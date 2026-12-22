import { useSyncExternalStore } from 'react'
import { queryClient } from './query'

const KEY = 'financy.token'
const listeners = new Set<() => void>()

export const getToken = () => localStorage.getItem(KEY) ?? sessionStorage.getItem(KEY)

function emit() {
  listeners.forEach((listener) => listener())
}

export function login(token: string, remember: boolean) {
  queryClient.clear()
  ;(remember ? localStorage : sessionStorage).setItem(KEY, token)
  emit()
}

export function logout() {
  localStorage.removeItem(KEY)
  sessionStorage.removeItem(KEY)
  // Evita que os dados de um usuário apareçam para o próximo.
  queryClient.clear()
  emit()
}

export function useToken() {
  return useSyncExternalStore((listener) => {
    listeners.add(listener)
    return () => listeners.delete(listener)
  }, getToken)
}
