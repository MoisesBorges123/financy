import 'dotenv/config'
import { defineConfig } from 'prisma/config'

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  datasource: {
    // O fallback permite rodar `prisma generate` sem um .env (ex.: no build).
    url: process.env.DATABASE_URL || 'file:./dev.db',
  },
})
