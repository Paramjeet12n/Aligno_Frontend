import { apiClient } from './apiClient'
import type { AuthResponse, AuthUser } from '../types/auth'

export const authApi = {
  async login(input: { email: string; password: string }): Promise<AuthResponse> {
    const { data } = await apiClient.post<AuthResponse>('/auth/login', input)
    return { token: data.token, user: normalizeAuthUser(data.user) }
  },
  async register(input: { name: string; email: string; password: string }): Promise<AuthResponse> {
    const { data } = await apiClient.post<AuthResponse>('/auth/register', input)
    return { token: data.token, user: normalizeAuthUser(data.user) }
  },
  async getMe(): Promise<AuthUser> {
    const { data } = await apiClient.get<AuthUser>('/auth/me')
    return normalizeAuthUser(data)
  },
}

function normalizeAuthUser(u: AuthUser): AuthUser {
  const r = u.role != null ? String(u.role).toUpperCase() : undefined
  const role = r === 'ADMIN' || r === 'USER' ? r : undefined
  return { ...u, role }
}

