import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { type Context, requireUser, signToken } from '../lib/auth.js'
import { appError, validate } from '../lib/errors.js'
import { prisma } from '../lib/prisma.js'

const email = z.string().trim().toLowerCase().pipe(z.email('E-mail inválido'))

const signUpSchema = z.object({
  name: z.string().trim().min(1, 'Informe o nome'),
  email,
  // bcrypt considera apenas os primeiros 72 bytes da senha.
  password: z
    .string()
    .min(8, 'A senha precisa ter ao menos 8 caracteres')
    .refine((value) => Buffer.byteLength(value) <= 72, 'Senha muito longa'),
})

const signInSchema = z.object({ email, password: z.string() })

export const userResolvers = {
  Query: {
    me: (_: unknown, __: unknown, context: Context) =>
      prisma.user.findUnique({ where: { id: requireUser(context) } }),
  },
  Mutation: {
    updateProfile: (_: unknown, args: { name: string }, context: Context) => {
      const userId = requireUser(context)
      const name = validate(signUpSchema.shape.name, args.name)
      return prisma.user.update({ where: { id: userId }, data: { name } })
    },

    signUp: async (_: unknown, args: { input: unknown }) => {
      const data = validate(signUpSchema, args.input)

      const exists = await prisma.user.findUnique({ where: { email: data.email } })
      if (exists) throw appError('E-mail já cadastrado', 'CONFLICT')

      const user = await prisma.user.create({
        data: {
          name: data.name,
          email: data.email,
          passwordHash: await bcrypt.hash(data.password, 10),
        },
      })
      return { token: signToken(user.id), user }
    },

    signIn: async (_: unknown, args: { input: unknown }) => {
      const data = validate(signInSchema, args.input)

      const user = await prisma.user.findUnique({ where: { email: data.email } })
      const valid = user && (await bcrypt.compare(data.password, user.passwordHash))
      if (!valid) throw appError('E-mail ou senha inválidos', 'UNAUTHENTICATED')

      return { token: signToken(user.id), user }
    },
  },
}
