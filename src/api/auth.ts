import { api } from './client'
import type { AuthResponse, User } from '../types'

export async function login(payload: {
  email: string
  password: string
}): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>('/login', payload)
  return data
}

export async function fetchMe(): Promise<User> {
  const { data } = await api.get<User>('/me')
  return data
}

export async function logout(): Promise<void> {
  await api.post('/logout')
}