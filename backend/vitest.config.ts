import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    env: {
      DATABASE_URL: 'file:./test.db',
      JWT_SECRET: 'segredo-apenas-para-testes',
    },
    globalSetup: './tests/setup.ts',
  },
})
