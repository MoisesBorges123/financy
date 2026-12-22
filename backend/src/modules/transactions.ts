import { z } from 'zod'
import { type Context, requireUser } from '../lib/auth.js'
import { appError, validate } from '../lib/errors.js'
import { prisma } from '../lib/prisma.js'
import { findOwnCategory } from './categories.js'

const transactionSchema = z.object({
  description: z.string().trim().min(1, 'Informe a descrição'),
  type: z.enum(['INCOME', 'EXPENSE']),
  amountInCents: z.number().int().positive('O valor precisa ser maior que zero'),
  date: z.iso.date('Data inválida (use AAAA-MM-DD)').transform((value) => new Date(value)),
  categoryId: z.string().nullish(),
})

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
    transactions: (_: unknown, __: unknown, context: Context) =>
      prisma.transaction.findMany({
        where: { userId: requireUser(context) },
        orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
      }),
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
