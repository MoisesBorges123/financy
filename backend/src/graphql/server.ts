import { ApolloServer } from '@apollo/server'
import type { Context } from '../lib/auth.js'
import { categoryResolvers } from '../modules/categories.js'
import { transactionResolvers } from '../modules/transactions.js'
import { userResolvers } from '../modules/users.js'
import { typeDefs } from './typeDefs.js'

export function createApolloServer() {
  return new ApolloServer<Context>({
    typeDefs,
    resolvers: {
      Query: {
        ...userResolvers.Query,
        ...categoryResolvers.Query,
        ...transactionResolvers.Query,
      },
      Mutation: {
        ...userResolvers.Mutation,
        ...categoryResolvers.Mutation,
        ...transactionResolvers.Mutation,
      },
      Category: categoryResolvers.Category,
      Transaction: transactionResolvers.Transaction,
    },
  })
}
