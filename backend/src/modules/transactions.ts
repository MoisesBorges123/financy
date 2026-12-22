import { z } from 'zod'
import type { Prisma } from '../generated/prisma/client.js'
import { type Context, requireUser } from '../lib/auth.js'
import { appError, validate } from '../lib/errors.js'
import { prisma } from '../lib/prisma.js'
import { findOwnCategory } from './categories.js'

const month = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Mês inválido (use AAAA-MM)')
const type = z.enum(['INCOME', 'EXPENSE'])

const transactionSchema = z.object({
  description: z.string().trim().min(1, 'Informe a descrição'),
  type,
  amountInCents: z
    .number()
    .int()
    .positive('O valor precisa ser maior que zero')
    .max(2_000_000_000, 'Valor muito alto'),
  date: z.iso.date('Data inválida (use AAAA-MM-DD)').transform((value) => new Date(value)),
  categoryId: z.string().nullish(),
})

const listSchema = z.object({
  filter: z
    .object({
      search: z.string().trim().nullish(),
      type: type.nullish(),
      categoryId: z.string().nullish(),
      month: month.nullish(),
    })
    .nullish(),
  page: z.number().int().min(1),
  perPage: z.number().int().min(1).max(100),
})

function monthRange(value: string) {
  const start = new Date(`${value}-01T00:00:00.000Z`)
  const end = new Date(start)
  end.setUTCMonth(end.getUTCMonth() + 1)
  return { gte: start, lt: end }
}

async function sumByType(where: Prisma.TransactionWhereInput) {
  const groups = await prisma.transaction.groupBy({
    by: ['type'],
    where,
    _sum: { amountInCents: true },
  })
  const total = (wanted: 'INCOME' | 'EXPENSE') =>
    groups.find((group) => group.type === wanted)?._sum.amountInCents ?? 0
  return { income: total('INCOME'), expense: total('EXPENSE') }
}

async function parseInput(input: unknown, userId: string) {
  const data = validate(transactionSchema, input)
  if (data.categoryId) await findOwnCategory(data.categoryId, userId)
  return { ...data, categoryId: data.categoryId || null }
}

async function findOwnTransaction(id: string, userId: string) {
  const transaction = await prisma.transaction.findFirst({ where: { id, userId } })
  if (!transaction) throw appError('Transação não encontrada', 'NOT_FOUND')
  return transaction
}

export const transactionResolvers = {
  Query: {
    transactions: async (_: unknown, args: unknown, context: Context) => {
      const userId = requireUser(context)
      const { filter, page, perPage } = validate(listSchema, args)

      const where: Prisma.TransactionWhereInput = {
        userId,
        description: filter?.search ? { contains: filter.search } : undefined,
        type: filter?.type ?? undefined,
        categoryId: filter?.categoryId || undefined,
        date: filter?.month ? monthRange(filter.month) : undefined,
      }
      const [items, total] = await Promise.all([
        prisma.transaction.findMany({
          where,
          orderBy: [{ date: 'desc' }, { createdAt: 'desc' }, { id: 'desc' }],
          skip: (page - 1) * perPage,
          take: perPage,
        }),
        prisma.transaction.count({ where }),
      ])
      return { items, total }
    },

    summary: async (_: unknown, args: { month: string }, context: Context) => {
      const userId = requireUser(context)
      const range = monthRange(validate(month, args.month))

      const [all, current, transactionCount, dates] = await Promise.all([
        sumByType({ userId }),
        sumByType({ userId, date: range }),
        prisma.transaction.count({ where: { userId } }),
        prisma.transaction.findMany({
          where: { userId },
          select: { date: true },
          distinct: ['date'],
          orderBy: { date: 'desc' },
        }),
      ])

      return {
        balanceInCents: all.income - all.expense,
        monthIncomeInCents: current.income,
        monthExpenseInCents: current.expense,
        transactionCount,
        months: [...new Set(dates.map(({ date }) => date.toISOString().slice(0, 7)))],
      }
    },
  },
  Mutation: {
    createTransaction: async (_: unknown, args: { input: unknown }, context: Context) => {
      const userId = requireUser(context)
      const data = await parseInput(args.input, userId)
      return prisma.transaction.create({ data: { ...data, userId } })
    },

    updateTransaction: async (
      _: unknown,
      args: { id: string; input: unknown },
      context: Context,
    ) => {
      const userId = requireUser(context)
      await findOwnTransaction(args.id, userId)
      const data = await parseInput(args.input, userId)
      return prisma.transaction.update({ where: { id: args.id, userId }, data })
    },

    deleteTransaction: async (_: unknown, args: { id: string }, context: Context) => {
      const userId = requireUser(context)
      await findOwnTransaction(args.id, userId)
      await prisma.transaction.delete({ where: { id: args.id, userId } })
      return true
    },
  },
  Transaction: {
    date: (transaction: { date: Date }) => transaction.date.toISOString().slice(0, 10),
    category: (transaction: { categoryId: string | null; userId: string }) =>
      transaction.categoryId
        ? prisma.category.findFirst({
            where: { id: transaction.categoryId, userId: transaction.userId },
          })
        : null,
  },
}
