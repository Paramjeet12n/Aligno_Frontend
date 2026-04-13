import axios from 'axios'
import { useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation() as { state?: { from?: string } }
  const [searchParams] = useSearchParams()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      await login(email.trim(), password)
      const dest = location.state?.from ?? searchParams.get('from') ?? '/dashboard'
      navigate(dest, { replace: true })
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const data = err.response?.data as { message?: string; code?: string } | undefined
        if (data?.message) {
          setError(data.message)
        } else if (!err.response) {
          setError('Cannot reach the API. Check VITE_API_BASE_URL and that the backend is running.')
        } else {
          setError('Login failed. Check your credentials.')
        }
      } else {
        setError('Login failed. Check your credentials.')
      }
    } finally {
      setLoading(false)
    }
  }

  const qs = searchParams.toString()

  return (
    <div className="mx-auto max-w-md aligno-panel p-8">
      <h1 className="font-display text-2xl font-semibold text-white">Welcome back</h1>
      <p className="mt-2 text-sm text-aligno-muted">
        New here?{' '}
        <Link className="aligno-link" to={qs ? `/register?${qs}` : '/register'}>
          Create an account
        </Link>
      </p>

      <form className="mt-8 space-y-4" onSubmit={onSubmit}>
        <label className="block">
          <span className="aligno-label">Email</span>
          <input
            className="aligno-input mt-1.5"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            type="email"
            autoComplete="email"
            required
          />
        </label>
        <label className="block">
          <span className="aligno-label">Password</span>
          <input
            className="aligno-input mt-1.5"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type="password"
            autoComplete="current-password"
            required
          />
        </label>

        {error ? <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">{error}</div> : null}

        <button type="submit" disabled={loading} className="aligno-btn-primary w-full">
          {loading ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </div>
  )
}
