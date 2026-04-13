import { apiClient } from './apiClient'
import type { AuthUser } from '../types/auth'

export type AdminCreateUserInput = {
  name: string
  email: string
  password: string
  role: 'ADMIN' | 'USER'
}

export const adminApi = {
  async createUser(input: AdminCreateUserInput): Promise<AuthUser> {
    const { data } = await apiClient.post<AuthUser>('/admin/users', input)
    return data
  },
}
