import { createContext, useCallback, useEffect, useMemo, useState } from 'react'
import { authApi } from '../services/authApi'
import { setUnauthorizedCallback } from '../services/apiClient'
import { wsService } from '../services/wsService'
import type { AuthUser } from '../types/auth'

function normalizeAuthUser(u: AuthUser): AuthUser {
  const r = u.role != null ? String(u.role).toUpperCase() : undefined
  const role = r === 'ADMIN' || r === 'USER' ? r : undefined
  return { ...u, role }
}

function parseStoredUser(raw: string | null): AuthUser | null {
  if (!raw) return null
  try {
    return normalizeAuthUser(JSON.parse(raw) as AuthUser)
  } catch {
    return null
  }
}

type AuthContextValue = {
  token: string | null
  user: AuthUser | null
  login: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string) => Promise<void>
  logout: () => void
}

const TOKEN_KEY = 'aligno_token'
const USER_KEY = 'aligno_user'

// Context + provider live together; fast-refresh prefers split files for exported contexts only.
/* eslint-disable react-refresh/only-export-components */
export const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY))
  const [user, setUser] = useState<AuthUser | null>(() => parseStoredUser(localStorage.getItem(USER_KEY)))

  const persist = useCallback((t: string, u: AuthUser) => {
    const normalized = normalizeAuthUser(u)
    localStorage.setItem(TOKEN_KEY, t)
    localStorage.setItem(USER_KEY, JSON.stringify(normalized))
    setToken(t)
    setUser(normalized)
  }, [])

  const clearSession = useCallback(() => {
    wsService.reset()
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    setToken(null)
    setUser(null)
  }, [])

  const logout = useCallback(() => {
    clearSession()
  }, [clearSession])

  useEffect(() => {
    setUnauthorizedCallback(clearSession)
    return () => setUnauthorizedCallback(null)
  }, [clearSession])

  useEffect(() => {
    if (!token) return
    let cancelled = false
    void authApi.getMe().then((fresh) => {
      if (!cancelled) {
        localStorage.setItem(USER_KEY, JSON.stringify(fresh))
        setUser(fresh)
      }
    })
    return () => {
      cancelled = true
    }
  }, [token])

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await authApi.login({ email, password })
      persist(res.token, res.user)
    },
    [persist],
  )

  const register = useCallback(
    async (name: string, email: string, password: string) => {
      const res = await authApi.register({ name, email, password })
      persist(res.token, res.user)
    },
    [persist],
  )

  const value = useMemo<AuthContextValue>(
    () => ({ token, user, login, register, logout }),
    [token, user, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

