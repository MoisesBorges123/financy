import { z } from 'zod'
import { type Context, requireUser } from '../lib/auth.js'
import { appError, validate } from '../lib/errors.js'
import { prisma } from '../lib/prisma.js'

const optionalText = z.string().trim().nullish()

const categorySchema = z.object({
  title: z.string().trim().min(1, 'Informe o título'),
  description: optionalText,
  icon: optionalText,
  color: optionalText,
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
    transactionCount: (category: { id: string; userId: string }) =>
      prisma.transaction.count({
        where: { categoryId: category.id, userId: category.userId },
      }),
  },
}
