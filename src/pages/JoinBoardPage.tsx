import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { boardApi } from '../services/boardApi'

export function JoinBoardPage() {
  const { token } = useAuth()
  const { inviteToken } = useParams()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const [password, setPassword] = useState('')
  const [err, setErr] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  const preview = useQuery({
    queryKey: ['invite-preview', inviteToken],
    queryFn: () => boardApi.previewInvite(inviteToken!),
    enabled: Boolean(inviteToken),
  })

  const join = useMutation({
    mutationFn: () => boardApi.joinBoard(inviteToken!, password.trim() || undefined),
    onSuccess: (res) => {
      void qc.invalidateQueries({ queryKey: ['boards'] })
      if (res.status === 'ALREADY_MEMBER') {
        navigate(`/boards/${res.boardId}`, { replace: true })
        return
      }
      if (res.status === 'PENDING_APPROVAL') {
        setPending(true)
        return
      }
      // default fallback
      navigate(`/boards/${res.boardId}`, { replace: true })
    },
    onError: () => {
      setErr('Could not join. Check the password or ask for a new invite.')
    },
  })

  if (!inviteToken) {
    return <div className="text-center text-rose-200">Invalid link.</div>
  }

  if (preview.isLoading) {
    return (
      <div className="mx-auto max-w-md space-y-4 aligno-panel p-8">
        <div className="h-6 w-40 animate-pulse rounded bg-aligno-elevated" />
        <div className="h-4 w-full animate-pulse rounded bg-aligno-elevated/60" />
      </div>
    )
  }

  if (!preview.data?.active) {
    return (
      <div className="mx-auto max-w-md space-y-4 aligno-panel p-8 text-center">
        <h1 className="font-display text-xl font-semibold text-white">Invite not available</h1>
        <p className="text-sm text-aligno-muted">This link may have expired or been revoked.</p>
        <Link className="aligno-link text-sm" to="/dashboard">
          Back to boards
        </Link>
      </div>
    )
  }

  const loginHref = `/login?from=${encodeURIComponent(`/join/${inviteToken}`)}`

  return (
    <div className="mx-auto max-w-md space-y-6 aligno-panel p-8">
      <div>
        <h1 className="font-display text-2xl font-semibold text-white">Join a board</h1>
        <p className="mt-2 text-sm text-aligno-muted">
          You’ve been invited to <span className="font-medium text-slate-200">{preview.data.boardName}</span>.
        </p>
      </div>

      {pending ? (
        <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-4 text-sm text-emerald-100">
          Request sent. The board owner must accept you before you can access this board.
        </div>
      ) : null}

      {preview.data.requiresPassword ? (
        <label className="block">
          <span className="aligno-label">Invite password</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="aligno-input mt-1.5"
            autoComplete="off"
          />
        </label>
      ) : null}

      {err ? <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">{err}</p> : null}

      {token ? (
        <button
          type="button"
          disabled={pending || join.isPending || (preview.data.requiresPassword && !password.trim())}
          onClick={() => {
            setErr(null)
            join.mutate()
          }}
          className="aligno-btn-primary w-full"
        >
          {pending ? 'Awaiting approval…' : join.isPending ? 'Sending request…' : 'Request access'}
        </button>
      ) : (
        <div className="space-y-3">
          <p className="text-sm text-aligno-muted">Sign in or register to accept this invite.</p>
          <Link to={loginHref} className="aligno-btn-primary block w-full text-center">
            Log in to join
          </Link>
          <Link
            to={`/register?from=${encodeURIComponent(`/join/${inviteToken}`)}`}
            className="block text-center text-sm aligno-link"
          >
            Create an account
          </Link>
        </div>
      )}
    </div>
  )
}
