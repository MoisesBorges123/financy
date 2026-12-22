import { getToken, logout } from './session'

const url = `${(import.meta.env.VITE_BACKEND_URL || 'http://localhost:4000').replace(/\/$/, '')}/graphql`

export async function gql<T>(query: string, variables?: Record<string, unknown>): Promise<T> {
  const token = getToken()

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      ...(token && { authorization: `Bearer ${token}` }),
    },
    body: JSON.stringify({ query, variables }),
  }).catch(() => {
    throw new Error('Não foi possível conectar ao servidor')
  })

  const body = await response.json()
  const error = body.errors?.[0]
  if (error) {
    // Token expirado ou inválido: volta para o login.
    if (token && error.extensions?.code === 'UNAUTHENTICATED') logout()
    throw new Error(error.message)
  }
  return body.data as T
}
