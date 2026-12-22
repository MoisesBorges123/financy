import { expressMiddleware } from '@as-integrations/express5'
import cors from 'cors'
import express from 'express'
import { env } from './env.js'
import { createApolloServer } from './graphql/server.js'
import { getUserId } from './lib/auth.js'

const apollo = createApolloServer()
await apollo.start()

const app = express()

app.use(
  '/graphql',
  cors({ origin: env.CORS_ORIGIN?.split(',') ?? '*' }),
  express.json(),
  expressMiddleware(apollo, {
    context: async ({ req }) => ({ userId: getUserId(req.headers.authorization) }),
  }),
)

app.listen(env.PORT, () => {
  console.log(`API em http://localhost:${env.PORT}/graphql`)
})
