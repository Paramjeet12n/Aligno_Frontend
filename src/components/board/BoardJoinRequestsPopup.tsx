import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo } from 'react'
import { boardApi } from '../../services/boardApi'
import type { JoinRequest } from '../../types/joinRequests'

type Props = {
  boardId: number
  onClose: () => void
}

export function BoardJoinRequestsPopup({ boardId, onClose }: Props) {
  const qc = useQueryClient()

  const requestsQuery = useQuery({
    queryKey: ['board-join-requests', boardId],
    queryFn: () => boardApi.listJoinRequests(boardId),
    staleTime: 0,
    refetchInterval: 3000,
  })

  const approve = useMutation({
    mutationFn: (requestId: number) => boardApi.approveJoinRequest(boardId, requestId),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['board-join-requests', boardId] })
      await qc.invalidateQueries({ queryKey: ['board', String(boardId)] })
    },
  })

  const reject = useMutation({
    mutationFn: (requestId: number) => boardApi.rejectJoinRequest(boardId, requestId),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['board-join-requests', boardId] })
    },
  })

  const items = useMemo(() => (requestsQuery.data ?? []) as JoinRequest[], [requestsQuery.data])

  return (
    <div className="aligno-panel p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-sm font-semibold text-white">Join requests</h2>
          <p className="mt-1 text-xs text-aligno-muted">Approve people before they can access this board.</p>
        </div>
        <button type="button" className="aligno-btn-ghost px-3 py-1.5 text-xs" onClick={onClose}>
          Close
        </button>
      </div>

      <div className="mt-4 space-y-2">
        {requestsQuery.isLoading ? <div className="text-sm text-aligno-muted">Loading…</div> : null}
        {requestsQuery.isError ? (
          <div className="text-sm text-rose-200">Could not load requests.</div>
        ) : null}

        {items.length === 0 && !requestsQuery.isLoading ? (
          <div className="text-sm text-aligno-muted italic">No pending requests.</div>
        ) : null}

        {items.map((r) => (
          <div
            key={r.id}
            className="flex items-center justify-between gap-3 rounded-xl border border-aligno-border bg-aligno-bg/60 px-4 py-3"
          >
            <div className="min-w-0">
              <div className="truncate text-sm font-medium text-white">{r.userName}</div>
              <div className="truncate text-xs text-aligno-muted">{r.userEmail}</div>
              <div className="mt-1 text-[11px] text-aligno-muted">
                Requested {new Date(r.requestedAt).toLocaleString()}
              </div>
            </div>
            <div className="flex shrink-0 gap-2">
              <button
                type="button"
                disabled={approve.isPending}
                onClick={() => approve.mutate(r.id)}
                className="aligno-btn-primary px-3 py-1.5 text-xs"
              >
                Approve
              </button>
              <button
                type="button"
                disabled={reject.isPending}
                onClick={() => reject.mutate(r.id)}
                className="aligno-btn-ghost px-3 py-1.5 text-xs text-rose-200 hover:text-rose-100"
              >
                Reject
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

