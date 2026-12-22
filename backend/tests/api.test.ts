import assert from 'node:assert/strict'
import { afterAll, describe, expect, it } from 'vitest'
import { createApolloServer } from '../src/graphql/server.js'
import { getUserId } from '../src/lib/auth.js'
import { prisma } from '../src/lib/prisma.js'

const server = createApolloServer()

afterAll(async () => {
  await server.stop()
  await prisma.$disconnect()
})

async function run(query: string, variables = {}, userId: string | null = null) {
  const response = await server.executeOperation(
    { query, variables },
    { contextValue: { userId } },
  )
  assert(response.body.kind === 'single')
  const { data, errors } = response.body.singleResult
  return { data: data as any, code: errors?.[0]?.extensions?.code }
}

async function signUp(email: string) {
  const { data } = await run(
    `mutation ($input: SignUpInput!) { signUp(input: $input) { token } }`,
    { input: { name: 'Teste', email, password: 'senha-segura' } },
  )
  const userId = getUserId(`Bearer ${data.signUp.token}`)
  assert(userId)
  return userId
}

const createCategory = `mutation ($input: CategoryInput!) { createCategory(input: $input) { id } }`
const createTransaction = `mutation ($input: TransactionInput!) {
  createTransaction(input: $input) { id date category { title } }
}`

describe('API', () => {
  it('exige autenticação', async () => {
    const { code } = await run(`{ transactions { total } }`)
    expect(code).toBe('UNAUTHENTICATED')
  })

  it('faz login e recusa senha errada', async () => {
    await signUp('login@teste.com')
    const signIn = `mutation ($input: SignInInput!) { signIn(input: $input) { token } }`

    const ok = await run(signIn, {
      input: { email: 'LOGIN@teste.com', password: 'senha-segura' },
    })
    expect(ok.data.signIn.token).toBeTruthy()

    const wrong = await run(signIn, {
      input: { email: 'login@teste.com', password: 'errada' },
    })
    expect(wrong.code).toBe('UNAUTHENTICATED')
  })

  it('isola os dados de cada usuário', async () => {
    const ana = await signUp('ana@teste.com')
    const bia = await signUp('bia@teste.com')

    const category = await run(createCategory, { input: { title: 'Mercado' } }, ana)
    const categoryId = category.data.createCategory.id
    const input = {
      description: 'Compras',
      type: 'EXPENSE',
      amountInCents: 1990,
      date: '2026-12-21',
      categoryId,
    }
    const created = await run(createTransaction, { input }, ana)
    const id = created.data.createTransaction.id
    expect(created.data.createTransaction.date).toBe('2026-12-21')

    const list = await run(`{ transactions { total } categories { id } }`, {}, bia)
    expect(list.data).toEqual({ transactions: { total: 0 }, categories: [] })

    const attempts = [
      run(createTransaction, { input }, bia),
      run(`mutation ($id: ID!) { deleteTransaction(id: $id) }`, { id }, bia),
      run(`mutation ($id: ID!) { deleteCategory(id: $id) }`, { id: categoryId }, bia),
      run(
        `mutation ($id: ID!, $input: TransactionInput!) {
          updateTransaction(id: $id, input: $input) { id }
        }`,
        { id, input: { ...input, categoryId: null } },
        bia,
      ),
    ]
    for (const attempt of await Promise.all(attempts)) {
      expect(attempt.code).toBe('NOT_FOUND')
    }
  })

  it('mantém a transação ao excluir a categoria', async () => {
    const user = await signUp('caio@teste.com')
    const category = await run(createCategory, { input: { title: 'Lazer' } }, user)
    const categoryId = category.data.createCategory.id
    await run(
      createTransaction,
      {
        input: {
          description: 'Cinema',
          type: 'EXPENSE',
          amountInCents: 3000,
          date: '2026-12-20',
          categoryId,
        },
      },
      user,
    )

    await run(`mutation ($id: ID!) { deleteCategory(id: $id) }`, { id: categoryId }, user)

    const { data } = await run(`{ transactions { items { category { id } } } }`, {}, user)
    expect(data.transactions.items).toEqual([{ category: null }])
  })

  it('filtra, pagina, resume e atualiza o perfil', async () => {
    const user = await signUp('duda@teste.com')
    const rows = [
      ['Salário', 'INCOME', 500000, '2026-11-05'],
      ['Aluguel', 'EXPENSE', 150000, '2026-12-01'],
      ['Mercado', 'EXPENSE', 20000, '2026-12-31'],
    ]
    for (const [description, type, amountInCents, date] of rows) {
      await run(createTransaction, { input: { description, type, amountInCents, date } }, user)
    }

    const list = `query ($filter: TransactionFilter, $page: Int!) {
      transactions(filter: $filter, page: $page, perPage: 1) { total items { description } }
    }`
    const page = await run(list, { filter: { month: '2026-12' }, page: 2 }, user)
    expect(page.data.transactions).toEqual({ total: 2, items: [{ description: 'Aluguel' }] })
    const search = await run(list, { filter: { search: 'merc' }, page: 1 }, user)
    expect(search.data.transactions.total).toBe(1)

    const { data } = await run(
      `{ summary(month: "2026-12") {
        balanceInCents monthIncomeInCents monthExpenseInCents months
      } }`,
      {},
      user,
    )
    expect(data.summary).toEqual({
      balanceInCents: 330000,
      monthIncomeInCents: 0,
      monthExpenseInCents: 170000,
      months: ['2026-12', '2026-11'],
    })

    const profile = await run(`mutation { updateProfile(name: "Duda Silva") { name } }`, {}, user)
    expect(profile.data.updateProfile.name).toBe('Duda Silva')
  })
})
