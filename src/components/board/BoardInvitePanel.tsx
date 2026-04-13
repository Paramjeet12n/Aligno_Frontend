import { useMutation } from '@tanstack/react-query'
import axios from 'axios'
import { useCallback, useState } from 'react'
import { boardApi } from '../../services/boardApi'

function createInviteErrorMessage(err: unknown): string {
  if (!axios.isAxiosError(err)) return 'Could not create invite. Try again.'
  const status = err.response?.status
  const data = err.response?.data as { message?: string; code?: string } | undefined
  if (status === 429 || data?.code === 'RATE_LIMITED') {
    return 'Too many requests. Wait a minute and try again.'
  }
  if (data?.message) return data.message
  if (!err.response) {
    return 'Could not reach the API. Check that the server is running and VITE_API_BASE_URL is correct.'
  }
  return 'Could not create invite. Try again.'
}

type Props = { boardId: number }

export function BoardInvitePanel({ boardId }: Props) {
  const [invitePassword, setInvitePassword] = useState('')
  const [expiresDays, setExpiresDays] = useState('')
  const [lastLink, setLastLink] = useState<string | null>(null)

  const create = useMutation({
    mutationFn: () => {
      const days = expiresDays.trim() ? Number(expiresDays) : NaN
      return boardApi.createInvite(boardId, {
        password: invitePassword.trim() || undefined,
        expiresInDays: Number.isFinite(days) && days > 0 ? days : undefined,
      })
    },
    onSuccess: (res) => {
      const full = `${window.location.origin}${res.joinPath}`
      setLastLink(full)
      void navigator.clipboard.writeText(full).catch(() => {})
    },
  })

  const copyAgain = useCallback(() => {
    if (lastLink) void navigator.clipboard.writeText(lastLink)
  }, [lastLink])

  return (
    <div className="aligno-panel p-5">
      <h2 className="font-display text-sm font-semibold text-white">Share this board</h2>
      <p className="mt-1 text-xs text-aligno-muted">
        Create an invite link (your “board code”) to share. Teammates open it, sign in, and join this board.
        Optional password limits who can use the link.
      </p>
      <div className="mt-4 flex flex-wrap items-end gap-3">
        <label className="block min-w-[12rem] flex-1">
          <span className="aligno-label">Invite password (optional)</span>
          <input
            type="password"
            value={invitePassword}
            onChange={(e) => setInvitePassword(e.target.value)}
            placeholder="Guests enter this"
            className="aligno-input mt-1 py-2 text-sm"
          />
        </label>
        <label className="block w-28">
          <span className="aligno-label">Expires (days)</span>
          <input
            type="number"
            min={1}
            value={expiresDays}
            onChange={(e) => setExpiresDays(e.target.value)}
            placeholder="—"
            className="aligno-input mt-1 py-2 text-sm"
          />
        </label>
        <button
          type="button"
          disabled={create.isPending}
          onClick={() => create.mutate()}
          className="aligno-btn-ghost shrink-0 py-2 text-xs"
        >
          {create.isPending ? 'Creating…' : 'Create share link'}
        </button>
      </div>
      {create.isError ? (
        <p className="mt-3 text-xs text-rose-300">{createInviteErrorMessage(create.error)}</p>
      ) : null}
      {lastLink ? (
        <div className="mt-4 rounded-xl border border-aligno-border bg-aligno-bg/80 p-3 text-xs">
          <div className="break-all font-mono text-aligno-accent">{lastLink}</div>
          <button type="button" onClick={copyAgain} className="aligno-link mt-2 text-xs">
            Copy again
          </button>
        </div>
      ) : null}
    </div>
  )
}
