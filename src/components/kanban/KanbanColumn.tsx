import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { memo, useCallback, useState } from 'react'
import type { Card, Column } from '../../types/board'
import { KanbanCard } from './KanbanCard'

type KanbanColumnProps = {
  column: Column
  cards: Card[]
  memberNameById: Map<number, string>
  onAddCard: (columnId: number, title: string, description?: string) => void
  addPending: boolean
  onEditCard: (card: Card) => void
  onDeleteCard: (cardId: number) => void
  deletingCardId: number | null
}

export const KanbanColumn = memo(function KanbanColumn({
  column,
  cards,
  memberNameById,
  onAddCard,
  addPending,
  onEditCard,
  onDeleteCard,
  deletingCardId,
}: KanbanColumnProps) {
  const { isOver, setNodeRef } = useDroppable({ id: `column-${column.id}` })
  const [draft, setDraft] = useState('')
  const [descDraft, setDescDraft] = useState('')
  const [open, setOpen] = useState(false)

  const submit = useCallback(() => {
    const title = draft.trim()
    if (!title) return
    const d = descDraft.trim()
    onAddCard(column.id, title, d || undefined)
    setDraft('')
    setDescDraft('')
    setOpen(false)
  }, [column.id, draft, descDraft, onAddCard])

  const sortableIds = cards.map((c) => `card-${c.id}`)

  return (
    <div
      ref={setNodeRef}
      className={[
        'aligno-kanban-col',
        isOver ? 'border-aligno-accent/50 ring-1 ring-aligno-accent/30' : '',
      ].join(' ')}
    >
      <div className="mb-3 flex items-center justify-between gap-2 border-b border-aligno-border/80 pb-2">
        <h2 className="font-display text-sm font-semibold tracking-tight text-white">{column.name}</h2>
        <span className="rounded-md bg-aligno-elevated px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-aligno-muted">
          {cards.length}
        </span>
      </div>
      <SortableContext items={sortableIds} strategy={verticalListSortingStrategy}>
        <div className="min-h-28 flex-1 space-y-2">
          {cards.map((card) => (
            <KanbanCard
              key={card.id}
              card={card}
              memberNameById={memberNameById}
              onEdit={onEditCard}
              onDelete={onDeleteCard}
              deletePending={deletingCardId === card.id}
            />
          ))}
        </div>
      </SortableContext>
      <div className="mt-3 border-t border-aligno-border/80 pt-2">
        {open ? (
          <div className="space-y-2">
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  submit()
                }
                if (e.key === 'Escape') {
                  setOpen(false)
                  setDraft('')
                  setDescDraft('')
                }
              }}
              placeholder="Card title"
              disabled={addPending}
              className="aligno-input py-2 text-sm"
              autoFocus
            />
            <textarea
              value={descDraft}
              onChange={(e) => setDescDraft(e.target.value)}
              placeholder="Description (optional)"
              disabled={addPending}
              rows={2}
              className="aligno-input resize-none py-2 text-sm"
            />
            <div className="flex gap-2">
              <button
                type="button"
                disabled={addPending || !draft.trim()}
                onClick={submit}
                className="aligno-btn-primary flex-1 py-2 text-xs"
              >
                Add card
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpen(false)
                  setDraft('')
                  setDescDraft('')
                }}
                className="aligno-btn-ghost py-2 text-xs"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="w-full rounded-xl border border-dashed border-aligno-border py-2.5 text-xs font-medium text-aligno-muted transition-colors hover:border-aligno-accent/40 hover:text-slate-300"
          >
            + Add card
          </button>
        )}
      </div>
    </div>
  )
})
