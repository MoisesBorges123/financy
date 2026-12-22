export const typeDefs = `#graphql
  enum TransactionType {
    INCOME
    EXPENSE
  }

  type User {
    id: ID!
    name: String!
    email: String!
  }

  type AuthPayload {
    token: String!
    user: User!
  }

  type Category {
    id: ID!
    title: String!
    description: String
    icon: String
    color: String
    transactionCount: Int!
  }

  type Transaction {
    id: ID!
    description: String!
    type: TransactionType!
    "Valor em centavos"
    amountInCents: Int!
    "Data no formato AAAA-MM-DD"
    date: String!
    category: Category
  }

  input SignUpInput {
    name: String!
    email: String!
    password: String!
  }

  input SignInInput {
    email: String!
    password: String!
  }

  input CategoryInput {
    title: String!
    description: String
    icon: String
    color: String
  }

  input TransactionInput {
    description: String!
    type: TransactionType!
    amountInCents: Int!
    date: String!
    categoryId: ID
  }

  type Query {
    me: User
    categories: [Category!]!
    transactions: [Transaction!]!
  }

  type Mutation {
    signUp(input: SignUpInput!): AuthPayload!
    signIn(input: SignInInput!): AuthPayload!

    createCategory(input: CategoryInput!): Category!
    updateCategory(id: ID!, input: CategoryInput!): Category!
    deleteCategory(id: ID!): Boolean!

    createTransaction(input: TransactionInput!): Transaction!
    updateTransaction(id: ID!, input: TransactionInput!): Transaction!
    deleteTransaction(id: ID!): Boolean!
  }
`
