import { GraphQLError } from 'graphql'
import { z } from 'zod'

type ErrorCode = 'UNAUTHENTICATED' | 'NOT_FOUND' | 'BAD_USER_INPUT' | 'CONFLICT'

export function appError(message: string, code: ErrorCode) {
  return new GraphQLError(message, { extensions: { code } })
}

export function validate<T extends z.ZodType>(schema: T, data: unknown): z.output<T> {
  const result = schema.safeParse(data)
  if (!result.success) {
    throw appError(result.error.issues[0]?.message ?? 'Dados inválidos', 'BAD_USER_INPUT')
  }
  return result.data
}
