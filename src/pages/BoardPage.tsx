import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { BoardInvitePanel } from '../components/board/BoardInvitePanel'
import { BoardJoinRequestsPopup } from '../components/board/BoardJoinRequestsPopup'
import { BoardMembersPanel } from '../components/board/BoardMembersPanel'
import { KanbanBoard } from '../components/kanban/KanbanBoard'
import { useAuth } from '../hooks/useAuth'
import { useBoardPresence } from '../hooks/useBoardPresence'
import { useBoardRealtime } from '../hooks/useBoardRealtime'
import { boardApi } from '../services/boardApi'
import { wsService } from '../services/wsService'

export function BoardPage() {
  const { token } = useAuth()
  const { boardId } = useParams()
  const [showMembers, setShowMembers] = useState(false)
  const [showRequests, setShowRequests] = useState(false)

  const boardQuery = useQuery({
    queryKey: ['board', boardId ?? ''],
    queryFn: () => boardApi.getBoard(boardId!),
    enabled: Boolean(boardId),
    staleTime: 45_000,
    refetchOnWindowFocus: false,
  })

  useBoardRealtime(boardId ?? '', token)
  const presence = useBoardPresence(boardId ?? '', token)

  if (!boardId) {
    return <div className="text-center text-rose-200">Missing board id.</div>
  }

  if (boardQuery.isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 animate-pulse rounded-lg bg-aligno-elevated" />
        <div className="h-4 w-full max-w-md animate-pulse rounded bg-aligno-elevated/60" />
        <div className="flex gap-4 pt-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className="aligno-kanban-col h-64 animate-pulse bg-aligno-elevated/40" />
          ))}
        </div>
      </div>
    )
  }
  if (boardQuery.isError || !boardQuery.data) {
    return (
      <div className="aligno-panel p-8 text-center">
        <p className="text-rose-200">We could not load this board.</p>
        <Link to="/dashboard" className="aligno-link mt-4 inline-block text-sm">
          ← Back to boards
        </Link>
      </div>
    )
  }

  const data = boardQuery.data
  const role = data.yourRole ?? 'MEMBER'
  const isOwner = data.isOwner ?? false
  const memberCount = data.members?.length ?? 0
  const activeUsers = presence?.users ?? []
  const realtimeOk = wsService.isConnected()

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 border-b border-aligno-border/80 pb-6 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Link
            to="/dashboard"
            className="aligno-link mb-3 inline-flex items-center gap-1 text-xs font-medium text-aligno-muted hover:text-aligno-accent"
          >
            ← All boards
          </Link>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-white">{data.name}</h1>
          <p className="mt-2 max-w-2xl text-sm text-aligno-muted">
            Drag cards between columns, edit details, and collaborate in real time. Your role on this board:{' '}
            <span className="font-medium text-slate-300">{role}</span>.
          </p>
        </div>
        <div className="relative flex gap-3">
          {/* Active users */}
          {activeUsers.length ? (
            <div className="hidden items-center gap-2 rounded-xl border border-aligno-border bg-aligno-surface/60 px-3 py-2 text-xs text-slate-300 sm:flex">
              <div className="flex -space-x-2">
                {activeUsers.slice(0, 5).map((u) => (
                  <div
                    key={u.userId}
                    title={u.name}
                    className="flex h-7 w-7 items-center justify-center rounded-full border border-aligno-border bg-slate-700 text-[11px] font-bold text-white uppercase"
                  >
                    {u.name.charAt(0)}
                  </div>
                ))}
              </div>
              <span className="text-aligno-muted">
                Active: <span className="text-slate-200">{activeUsers.length}</span>
              </span>
            </div>
          ) : null}

          <div
            className={[
              'hidden items-center gap-2 rounded-xl border px-3 py-2 text-xs sm:flex',
              realtimeOk ? 'border-emerald-500/25 bg-emerald-500/10 text-emerald-100' : 'border-amber-500/25 bg-amber-500/10 text-amber-100',
            ].join(' ')}
            title={realtimeOk ? 'Real-time connected' : 'Real-time not connected; using polling'}
          >
            <span className="inline-block h-2 w-2 rounded-full" style={{ background: realtimeOk ? '#34d399' : '#fbbf24' }} />
            {realtimeOk ? 'Realtime' : 'Polling'}
          </div>

          {isOwner ? (
            <button
              type="button"
              onClick={() => setShowRequests((v) => !v)}
              className="inline-flex items-center gap-2 shrink-0 rounded-xl border border-aligno-border bg-aligno-surface/60 px-4 py-2 text-sm font-medium text-slate-300 transition-all hover:border-aligno-accent/40 hover:text-white"
            >
              Requests
            </button>
          ) : null}

          {/* Members toggle button */}
          <button
            type="button"
            onClick={() => setShowMembers((prev) => !prev)}
            className="inline-flex items-center gap-2 shrink-0 rounded-xl border border-aligno-border bg-aligno-surface/60 px-4 py-2 text-sm font-medium text-slate-300 transition-all hover:border-aligno-accent/40 hover:text-white"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-aligno-accent/20 text-xs font-bold text-aligno-accent">
              {memberCount}
            </span>
            {showMembers ? 'Hide Members' : 'Members'}
          </button>

          {/* Floating popup instead of sidebar */}
          {showMembers && data.members && data.members.length > 0 ? (
            <>
              <button
                type="button"
                aria-label="Close members popup"
                className="fixed inset-0 z-40 cursor-default"
                onClick={() => setShowMembers(false)}
              />
              <div className="absolute right-0 top-12 z-50 w-[22rem] max-w-[90vw] animate-[fadeIn_0.12s_ease-out]">
                <BoardMembersPanel boardId={data.id} members={data.members} isOwner={isOwner} />
              </div>
            </>
          ) : null}

          {showRequests && isOwner ? (
            <>
              <button
                type="button"
                aria-label="Close join requests popup"
                className="fixed inset-0 z-40 cursor-default"
                onClick={() => setShowRequests(false)}
              />
              <div className="absolute right-0 top-12 z-50 w-[26rem] max-w-[90vw] animate-[fadeIn_0.12s_ease-out]">
                <BoardJoinRequestsPopup boardId={data.id} onClose={() => setShowRequests(false)} />
              </div>
            </>
          ) : null}
          
          {/* Delete board button - admins/owners only */}
          {(isOwner || role === 'ADMIN') && (
            <button
              type="button"
              onClick={async () => {
                if (!window.confirm(`Are you absolutely sure you want to delete ${data.name}? This action cannot be undone.`)) return
                try {
                  await boardApi.deleteBoard(data.id)
                  window.location.href = '/dashboard'
                } catch(e) {
                  alert('Refused: Only admins/owners can delete a room.')
                }
              }}
              className="inline-flex items-center gap-2 shrink-0 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-sm font-medium text-rose-300 transition-all hover:border-rose-500/50 hover:bg-rose-500/20"
            >
              Delete Room
            </button>
          )}
        </div>
      </div>

      {/* Only the board owner sees the invite panel */}
      {isOwner && <BoardInvitePanel boardId={data.id} />}

      {/* Main content: Kanban board */}
      <div className="min-w-0">
        <KanbanBoard board={data} />
      </div>
    </div>
  )
}
