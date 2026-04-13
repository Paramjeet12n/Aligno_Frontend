import { CSS } from '@dnd-kit/utilities'
import { memo, useCallback, useMemo, useState } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import type { Card } from '../../types/board'

type KanbanCardProps = {
  card: Card
  memberNameById: Map<number, string>
  onEdit: (card: Card) => void
  onDelete: (cardId: number) => void
  deletePending: boolean
}

export const KanbanCard = memo(function KanbanCard({
  card,
  memberNameById,
  onEdit,
  onDelete,
  deletePending,
}: KanbanCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: `card-${card.id}`,
  })
  const [infoOpen, setInfoOpen] = useState(false)

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  const stop = useCallback((e: React.SyntheticEvent) => {
    e.stopPropagation()
  }, [])

  const createdByName = useMemo(() => {
    const id = card.createdById
    if (!id) return null
    return memberNameById.get(id) ?? `User #${id}`
  }, [card.createdById, memberNameById])

  const updatedByName = useMemo(() => {
    const id = card.updatedById
    if (!id) return null
    return memberNameById.get(id) ?? `User #${id}`
  }, [card.updatedById, memberNameById])

  const updatedAtLabel = useMemo(() => new Date(card.updatedAt).toLocaleString(), [card.updatedAt])
  const createdAtLabel = useMemo(() => new Date(card.createdAt).toLocaleString(), [card.createdAt])

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={[
        'group flex gap-2 rounded-xl border border-aligno-border bg-aligno-bg p-2.5 text-sm shadow-sm',
        isDragging ? 'opacity-55 ring-2 ring-aligno-accent/40' : 'opacity-100',
      ].join(' ')}
    >
      <button
        type="button"
        className="mt-0.5 flex h-8 w-6 shrink-0 cursor-grab touch-none items-center justify-center rounded-lg border border-transparent text-aligno-muted hover:border-aligno-border hover:bg-aligno-elevated active:cursor-grabbing"
        aria-label="Drag card"
        {...attributes}
        {...listeners}
      >
        <span className="select-none text-xs leading-none tracking-tighter" aria-hidden>
          ⋮⋮
        </span>
      </button>
      <div className="min-w-0 flex-1">
        <div className="font-medium text-slate-100">{card.title}</div>
        {card.description ? (
          <div className="mt-1 line-clamp-4 text-xs text-slate-400">{card.description}</div>
        ) : null}

        <div className="mt-2 flex items-center gap-2">
          <div className="text-[10px] text-aligno-muted">
            Updated {updatedAtLabel}
          </div>
          <div className="relative">
            <button
              type="button"
              onPointerDown={stop}
              onClick={() => setInfoOpen((v) => !v)}
              className="inline-flex items-center justify-center rounded-md border border-aligno-border bg-aligno-surface/60 px-2 py-0.5 text-[11px] text-slate-300 hover:border-aligno-accent/40 hover:text-white"
              aria-label="Card info"
              title="Card info"
            >
              i
            </button>
            {infoOpen ? (
              <>
                <button
                  type="button"
                  aria-label="Close card info"
                  className="fixed inset-0 z-40 cursor-default"
                  onClick={() => setInfoOpen(false)}
                />
                <div className="absolute left-0 top-7 z-50 w-64 rounded-xl border border-aligno-border bg-aligno-surface p-3 text-xs text-slate-200 shadow-[0_10px_30px_rgba(0,0,0,0.45)]">
                  <div className="text-[11px] font-semibold text-white">Card history</div>
                  <div className="mt-2 space-y-1 text-aligno-muted">
                    <div>
                      <span className="text-slate-300">Created:</span>{' '}
                      {createdByName ?? 'Unknown'} • {createdAtLabel}
                    </div>
                    <div>
                      <span className="text-slate-300">Last edited:</span>{' '}
                      {updatedByName ?? createdByName ?? 'Unknown'} •{' '}
                      {updatedAtLabel}
                    </div>
                  </div>
                </div>
              </>
            ) : null}
          </div>
        </div>
      </div>
      <div className="flex shrink-0 flex-col gap-1 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
        <button
          type="button"
          onPointerDown={stop}
          onClick={() => onEdit(card)}
          className="rounded-lg px-2 py-1 text-xs font-medium text-aligno-accent hover:bg-aligno-accent/10"
        >
          Edit
        </button>
        <button
          type="button"
          disabled={deletePending}
          onPointerDown={stop}
          onClick={() => onDelete(card.id)}
          className="rounded-lg px-2 py-1 text-xs font-medium text-rose-300 hover:bg-rose-500/15 disabled:opacity-40"
        >
          Delete
        </button>
      </div>
    </div>
  )
})
