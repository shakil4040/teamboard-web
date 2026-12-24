import { api } from './client'
import type { ApiResource, User } from '../types'

export async function fetchUsers(): Promise<User[]> {
  const { data } = await api.get<ApiResource<User[]>>('/users')
  return data.data
}