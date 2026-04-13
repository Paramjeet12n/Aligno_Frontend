import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useCallback } from 'react'
import { boardApi } from '../../services/boardApi'
import type { BoardDetail, BoardMember } from '../../types/board'

type Props = {
  boardId: number
  members: BoardMember[]
  isOwner: boolean
}

export function BoardMembersPanel({ boardId, members, isOwner }: Props) {
  const qc = useQueryClient()
  const boardKey = String(boardId)

  const kickMember = useMutation({
    mutationFn: (userId: number) => boardApi.kickMember(boardId, userId),
    onSuccess: (_void, kickedUserId) => {
      // Remove the kicked member from the cached board data
      qc.setQueryData<BoardDetail>(['board', boardKey], (prev) => {
        if (!prev) return prev
        return {
          ...prev,
          members: prev.members?.filter((m) => m.userId !== kickedUserId),
        }
      })
    },
  })

  const handleKick = useCallback(
    (userId: number, name: string) => {
      if (!window.confirm(`Remove "${name}" from this board? They will lose access immediately.`)) return
      kickMember.mutate(userId)
    },
    [kickMember],
  )

  return (
    <div className="aligno-panel p-5">
      <h2 className="font-display text-sm font-semibold text-white">Board Members</h2>
      <p className="mt-1 text-xs text-aligno-muted">
        {members.length} {members.length === 1 ? 'person' : 'people'} on this board.
        {isOwner && ' As the owner, you can remove members.'}
      </p>

      <div className="mt-4 space-y-2">
        {members.map((member) => (
          <div
            key={member.userId}
            className="flex items-center justify-between rounded-xl border border-aligno-border bg-aligno-bg/60 px-4 py-3 transition-colors hover:border-aligno-border/80"
          >
            <div className="flex items-center gap-3 min-w-0">
              {/* Avatar circle with initial */}
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-aligno-accent/60 to-emerald-600/60 text-xs font-bold text-white uppercase">
                {member.name.charAt(0)}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="truncate text-sm font-medium text-white">{member.name}</span>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                      member.role === 'OWNER'
                        ? 'bg-amber-500/20 text-amber-300'
                        : member.role === 'ADMIN'
                          ? 'bg-blue-500/20 text-blue-300'
                          : 'bg-slate-500/20 text-slate-400'
                    }`}
                  >
                    {member.role}
                  </span>
                </div>
                <p className="truncate text-xs text-aligno-muted">{member.email}</p>
              </div>
            </div>

            {/* Kick button — only shown to the owner, and not for the owner's own row */}
            {isOwner && member.role !== 'OWNER' && (
              <button
                type="button"
                disabled={kickMember.isPending}
                onClick={() => handleKick(member.userId, member.name)}
                className="ml-3 shrink-0 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-300 transition-all hover:border-rose-500/50 hover:bg-rose-500/20 hover:text-rose-200 disabled:opacity-50"
              >
                {kickMember.isPending && kickMember.variables === member.userId ? 'Removing…' : 'Remove'}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
