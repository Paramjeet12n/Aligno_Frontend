import axios from 'axios'

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080'

type UnauthorizedCallback = () => void
let unauthorizedCallback: UnauthorizedCallback | null = null

export function setUnauthorizedCallback(cb: UnauthorizedCallback | null) {
  unauthorizedCallback = cb
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
})

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('aligno_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

apiClient.interceptors.response.use(
  (res) => res,
  (err) => {
    if (!axios.isAxiosError(err) || !err.response) return Promise.reject(err)
    const status = err.response.status
    const path = err.config?.url ?? ''
    const isAuthAttempt = path.includes('/auth/login') || path.includes('/auth/register')
    // Spring returns 403 for unauthenticated JWT routes; treat like 401 for session refresh.
    const authMeForbidden = status === 403 && path.replace(/^\//, '').startsWith('auth/me')
    if (!isAuthAttempt && (status === 401 || authMeForbidden)) {
      unauthorizedCallback?.()
    }
    return Promise.reject(err)
  },
)
