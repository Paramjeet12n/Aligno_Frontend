import { useMutation } from '@tanstack/react-query'
import axios from 'axios'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { adminApi } from '../services/adminApi'

export function AdminUsersPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<'ADMIN' | 'USER'>('ADMIN')
  const [success, setSuccess] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const create = useMutation({
    mutationFn: () =>
      adminApi.createUser({
        name: name.trim(),
        email: email.trim(),
        password,
        role,
      }),
    onSuccess: (created) => {
      setError(null)
      setSuccess(
        `Created ${created.role === 'ADMIN' ? 'administrator' : 'user'} ${created.email}. They can sign in with this email and password.`,
      )
      setName('')
      setEmail('')
      setPassword('')
      setRole('ADMIN')
    },
    onError: (err: unknown) => {
      setSuccess(null)
      if (axios.isAxiosError(err)) {
        const data = err.response?.data as { code?: string; message?: string } | undefined
        if (data?.code === 'EMAIL_EXISTS') {
          setError('That email is already registered.')
          return
        }
        if (err.response?.status === 403) {
          setError('You need administrator access to create users.')
          return
        }
        setError(data?.message ?? 'Could not create user. Check the form and try again.')
        return
      }
      setError('Could not create user. Try again.')
    },
  })

  return (
    <div className="space-y-8">
      <div>
        <Link
          to="/dashboard"
          className="aligno-link mb-3 inline-flex items-center gap-1 text-xs font-medium text-aligno-muted hover:text-aligno-accent"
        >
          ← Boards
        </Link>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-white">Create users</h1>
        <p className="mt-2 max-w-xl text-sm text-aligno-muted">
          Add accounts with admin or standard access. New users sign in with the email and password you set here.
        </p>
      </div>

      <div className="mx-auto max-w-md aligno-panel p-8">
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault()
            setSuccess(null)
            setError(null)
            if (password.length < 8) {
              setError('Password must be at least 8 characters.')
              return
            }
            create.mutate()
          }}
        >
          <label className="block">
            <span className="aligno-label">Full name</span>
            <input
              className="aligno-input mt-1.5"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
              required
            />
          </label>
          <label className="block">
            <span className="aligno-label">Email</span>
            <input
              className="aligno-input mt-1.5"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              autoComplete="off"
              required
            />
          </label>
          <label className="block">
            <span className="aligno-label">Temporary password</span>
            <input
              className="aligno-input mt-1.5"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              autoComplete="new-password"
              minLength={8}
              required
            />
            <span className="mt-1 block text-xs text-aligno-muted">Minimum 8 characters. Share it securely with the new user.</span>
          </label>
          <label className="block">
            <span className="aligno-label">Role</span>
            <select
              className="aligno-input mt-1.5"
              value={role}
              onChange={(e) => setRole(e.target.value as 'ADMIN' | 'USER')}
            >
              <option value="ADMIN">Administrator</option>
              <option value="USER">Standard user</option>
            </select>
          </label>

          {success ? (
            <div className="rounded-lg border border-aligno-accent/40 bg-aligno-accent/10 px-3 py-2 text-sm text-slate-100">
              {success}
            </div>
          ) : null}
          {error ? (
            <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">
              {error}
            </div>
          ) : null}

          <button type="submit" disabled={create.isPending} className="aligno-btn-primary w-full">
            {create.isPending ? 'Creating…' : 'Create account'}
          </button>
        </form>
      </div>
    </div>
  )
}
