import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { gql } from './api'

export type TransactionType = 'INCOME' | 'EXPENSE'
export type User = { id: string; name: string; email: string }
export type Category = {
  id: string
  title: string
  description: string | null
  icon: string | null
  color: string | null
  transactionCount: number
  totalInCents: number
}
export type Transaction = {
  id: string
  description: string
  type: TransactionType
  amountInCents: number
  date: string
  category: Pick<Category, 'id' | 'title' | 'icon' | 'color'> | null
}
export type TransactionFilter = {
  search?: string
  type?: TransactionType
  categoryId?: string
  month?: string
}
export type TransactionInput = {
  description: string
  type: TransactionType
  amountInCents: number
  date: string
  categoryId: string | null
}
export type CategoryInput = {
  title: string
  description: string | null
  icon: string
  color: string
}

export const useMe = () =>
  useQuery({
    queryKey: ['me'],
    queryFn: () => gql<{ me: User }>('{ me { id name email } }').then((data) => data.me),
  })

export const useCategories = () =>
  useQuery({
    queryKey: ['categories'],
    queryFn: () =>
      gql<{ categories: Category[] }>(
        '{ categories { id title description icon color transactionCount totalInCents } }',
      ).then((data) => data.categories),
  })

export const useTransactions = (filter: TransactionFilter, page: number, perPage: number) =>
  useQuery({
    queryKey: ['transactions', filter, page, perPage],
    placeholderData: keepPreviousData,
    queryFn: () =>
      gql<{ transactions: { items: Transaction[]; total: number } }>(
        `query ($filter: TransactionFilter, $page: Int!, $perPage: Int!) {
          transactions(filter: $filter, page: $page, perPage: $perPage) {
            total
            items { id description type amountInCents date category { id title icon color } }
          }
        }`,
        { filter, page, perPage },
      ).then((data) => data.transactions),
  })

type Summary = {
  balanceInCents: number
  monthIncomeInCents: number
  monthExpenseInCents: number
  transactionCount: number
  months: string[]
}

export const useSummary = (month: string) =>
  useQuery({
    queryKey: ['summary', month],
    queryFn: () =>
      gql<{ summary: Summary }>(
        `query ($month: String!) {
          summary(month: $month) {
            balanceInCents monthIncomeInCents monthExpenseInCents transactionCount months
          }
        }`,
        { month },
      ).then((data) => data.summary),
  })

/** Qualquer alteração afeta listas e totais, então invalida tudo. */
function useWrite<TVariables>(run: (variables: TVariables) => Promise<unknown>) {
  const client = useQueryClient()
  return useMutation({ mutationFn: run, onSuccess: () => client.invalidateQueries() })
}

export const useSaveTransaction = (id?: string) =>
  useWrite((input: TransactionInput) =>
    id
      ? gql(
          `mutation ($id: ID!, $input: TransactionInput!) {
            updateTransaction(id: $id, input: $input) { id }
          }`,
          { id, input },
        )
      : gql(`mutation ($input: TransactionInput!) { createTransaction(input: $input) { id } }`, {
          input,
        }),
  )

export const useSaveCategory = (id?: string) =>
  useWrite((input: CategoryInput) =>
    id
      ? gql(
          `mutation ($id: ID!, $input: CategoryInput!) {
            updateCategory(id: $id, input: $input) { id }
          }`,
          { id, input },
        )
      : gql(`mutation ($input: CategoryInput!) { createCategory(input: $input) { id } }`, {
          input,
        }),
  )

export const useDeleteTransaction = () =>
  useWrite((id: string) => gql('mutation ($id: ID!) { deleteTransaction(id: $id) }', { id }))

export const useDeleteCategory = () =>
  useWrite((id: string) => gql('mutation ($id: ID!) { deleteCategory(id: $id) }', { id }))

export const useUpdateProfile = () =>
  useWrite((name: string) =>
    gql('mutation ($name: String!) { updateProfile(name: $name) { id } }', { name }),
  )
