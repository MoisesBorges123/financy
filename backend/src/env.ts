import 'dotenv/config'
import { z } from 'zod'

const emptyToUndefined = (value: unknown) => (value === '' ? undefined : value)

const schema = z.object({
  JWT_SECRET: z.string().min(16, 'JWT_SECRET precisa ter ao menos 16 caracteres'),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL é obrigatória'),
  PORT: z.preprocess(emptyToUndefined, z.coerce.number().int().positive().default(4000)),
  CORS_ORIGIN: z.preprocess(emptyToUndefined, z.string().optional()),
})

export const env = schema.parse(process.env)
