import jwt from 'jsonwebtoken'
import { env } from '../env.js'
import { appError } from './errors.js'

export interface Context {
  userId: string | null
}

export function signToken(userId: string) {
  return jwt.sign({}, env.JWT_SECRET, { subject: userId, expiresIn: '7d' })
}

export function getUserId(authorization: string | undefined): string | null {
  const [scheme, token] = authorization?.split(' ') ?? []
  if (scheme !== 'Bearer' || !token) return null

  try {
    const payload = jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] })
    return typeof payload === 'string' ? null : (payload.sub ?? null)
  } catch {
    return null
  }
}

export function requireUser(context: Context): string {
  if (!context.userId) throw appError('Não autenticado', 'UNAUTHENTICATED')
  return context.userId
}
