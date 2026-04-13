export type AuthUser = {
  id: number
  name: string
  email: string
  role?: 'USER' | 'ADMIN'
}

export type AuthResponse = {
  token: string
  user: AuthUser
}

