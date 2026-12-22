import { z } from 'zod'
import { type Context, requireUser } from '../lib/auth.js'
import { appError, validate } from '../lib/errors.js'
import { prisma } from '../lib/prisma.js'

const optionalText = z.string().trim().nullish()

export const ICONS = [
  'briefcase-business', 'car-front', 'heart-pulse', 'piggy-bank', 'shopping-cart', 'ticket',
  'tool-case', 'utensils', 'paw-print', 'house', 'gift', 'dumbbell', 'book-open',
  'baggage-claim', 'mailbox', 'receipt-text',
] as const
export const COLORS = ['green', 'blue', 'purple', 'pink', 'red', 'orange', 'yellow'] as const

const categorySchema = z.object({
  title: z.string().trim().min(1, 'Informe o título'),
  description: optionalText,
  icon: z.enum(ICONS, 'Ícone inválido').nullish(),
  color: z.enum(COLORS, 'Cor inválida').nullish(),
})

export async function findOwnCategory(id: string, userId: string) {
  const category = await prisma.category.findFirst({ where: { id, userId } })
  if (!category) throw appError('Categoria não encontrada', 'NOT_FOUND')
  return category
}

async function ensureTitleIsFree(title: string, userId: string, ignoreId?: string) {
  const found = await prisma.category.findFirst({
    where: { title, userId, NOT: ignoreId ? { id: ignoreId } : undefined },
  })
  if (found) throw appError('Já existe uma categoria com esse título', 'CONFLICT')
}

export const categoryResolvers = {
  Query: {
    categories: (_: unknown, __: unknown, context: Context) =>
      prisma.category.findMany({
        where: { userId: requireUser(context) },
        orderBy: { title: 'asc' },
      }),
  },
  Mutation: {
    createCategory: async (_: unknown, args: { input: unknown }, context: Context) => {
      const userId = requireUser(context)
      const data = validate(categorySchema, args.input)
      await ensureTitleIsFree(data.title, userId)
      return prisma.category.create({ data: { ...data, userId } })
    },

    updateCategory: async (
      _: unknown,
      args: { id: string; input: unknown },
      context: Context,
    ) => {
      const userId = requireUser(context)
      const data = validate(categorySchema, args.input)
      await findOwnCategory(args.id, userId)
      await ensureTitleIsFree(data.title, userId, args.id)
      return prisma.category.update({ where: { id: args.id, userId }, data })
    },

    deleteCategory: async (_: unknown, args: { id: string }, context: Context) => {
      const userId = requireUser(context)
      await findOwnCategory(args.id, userId)
      await prisma.category.delete({ where: { id: args.id, userId } })
      return true
    },
  },
  Category: {
    totalInCents: async (category: { id: string; userId: string }) => {
      const result = await prisma.transaction.aggregate({
        where: { categoryId: category.id, userId: category.userId },
        _sum: { amountInCents: true },
      })
      return result._sum.amountInCents ?? 0
    },
    transactionCount: (category: { id: string; userId: string }) =>
      prisma.transaction.count({
        where: { categoryId: category.id, userId: category.userId },
      }),
  },
}
