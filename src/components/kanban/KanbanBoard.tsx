import { DndContext, PointerSensor, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { memo, useCallback, useMemo, useState } from 'react'
import { boardApi } from '../../services/boardApi'
import type { BoardDetail, BoardMember, Card, CreateCardInput } from '../../types/board'
import { CardEditModal } from './CardEditModal'
import { KanbanColumn } from './KanbanColumn'

type KanbanBoardProps = { board: BoardDetail }

export const KanbanBoard = memo(function KanbanBoard({ board }: KanbanBoardProps) {
  const qc = useQueryClient()
  const boardKey = String(board.id)
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }))
  const [columnDraft, setColumnDraft] = useState('')
  const [columnOpen, setColumnOpen] = useState(false)
  const [editingCard, setEditingCard] = useState<Card | null>(null)

  const updateCard = useMutation<
    Card,
    unknown,
    { cardId: number; patch: { columnId?: number; position?: number; title?: string; description?: string } },
    { previous?: BoardDetail }
  >({
    mutationFn: ({ cardId, patch }) => boardApi.updateCard(cardId, patch),
    onError: (_err, _vars, ctx) => {
      if (ctx?.previous) qc.setQueryData(['board', boardKey], ctx.previous)
    },
    onSuccess: (card) => {
      qc.setQueryData<BoardDetail>(['board', boardKey], (prev) => (prev ? mergeServerCard(prev, card) : prev))
    },
    onMutate: async (vars) => {
      await qc.cancelQueries({ queryKey: ['board', boardKey] })
      const previous = qc.getQueryData<BoardDetail>(['board', boardKey])
      if (!previous) return { previous }
      if (vars.patch.columnId !== undefined || vars.patch.position !== undefined) {
        const next = optimisticMove(
          previous,
          vars.cardId,
          vars.patch.columnId,
          vars.patch.position,
        )
        qc.setQueryData(['board', boardKey], next)
      } else if (vars.patch.title !== undefined || vars.patch.description !== undefined) {
        const next = optimisticPatchText(previous, vars.cardId, vars.patch.title, vars.patch.description)
        if (next) qc.setQueryData(['board', boardKey], next)
      }
      return { previous }
    },
  })

  const deleteCard = useMutation<void, unknown, number, { previous?: BoardDetail }>({
    mutationFn: (cardId) => boardApi.deleteCard(cardId),
    onError: (_err, _id, ctx) => {
      if (ctx?.previous) qc.setQueryData(['board', boardKey], ctx.previous)
    },
    onSuccess: (_void, cardId) => {
      qc.setQueryData<BoardDetail>(['board', boardKey], (prev) =>
        prev ? removeCardFromBoard(prev, cardId) : prev,
      )
    },
    onMutate: async (cardId) => {
      await qc.cancelQueries({ queryKey: ['board', boardKey] })
      const previous = qc.getQueryData<BoardDetail>(['board', boardKey])
      if (previous) qc.setQueryData(['board', boardKey], removeCardFromBoard(previous, cardId))
      return { previous }
    },
  })

  const createCard = useMutation({
    mutationFn: (input: CreateCardInput) => boardApi.createCard(input),
    onSuccess: (card) => {
      qc.setQueryData<BoardDetail>(['board', boardKey], (prev) => (prev ? mergeServerCard(prev, card) : prev))
    },
  })

  const createColumn = useMutation({
    mutationFn: (name: string) =>
      boardApi.createColumn({ boardId: board.id, name: name.trim(), position: undefined }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['board', boardKey] })
      setColumnDraft('')
      setColumnOpen(false)
    },
  })

  const onAddCard = useCallback(
    (columnId: number, title: string, description?: string) => {
      createCard.mutate({ columnId, title, description })
    },
    [createCard],
  )

  const onEditCard = useCallback((card: Card) => {
    setEditingCard(card)
  }, [])

  const onDeleteCard = useCallback(
    (cardId: number) => {
      if (!window.confirm('Delete this card? This cannot be undone.')) return
      deleteCard.mutate(cardId)
    },
    [deleteCard],
  )

  const onSaveEdit = useCallback(
    (cardId: number, title: string, description: string) => {
      updateCard.mutate(
        { cardId, patch: { title, description: description.trim() } },
        {
          onSuccess: () => setEditingCard(null),
        },
      )
    },
    [updateCard],
  )

  const creatingColumnId =
    createCard.isPending && createCard.variables ? createCard.variables.columnId : null

  const onDragEnd = useCallback(
    (event: DragEndEvent) => {
      const activeId = String(event.active.id)
      const overId = event.over ? String(event.over.id) : null
      if (!overId) return

      const activeCardId = parseCardId(activeId)
      if (!activeCardId) return

      const from = findCard(board, activeCardId)
      if (!from) return

      const targetColumnId = parseColumnId(overId) ?? parseCardColumnId(board, overId)
      if (!targetColumnId) return

      const targetPos = computeTargetPosition(board, activeCardId, targetColumnId, overId)

      if (from.columnId === targetColumnId && from.position === targetPos) return

      updateCard.mutate({ cardId: activeCardId, patch: { columnId: targetColumnId, position: targetPos } })
    },
    [board, updateCard],
  )

  const columns = useMemo(
    () => [...board.columns].sort((a, b) => a.column.position - b.column.position),
    [board.columns],
  )

  const memberNameById = useMemo(() => {
    const map = new Map<number, string>()
    for (const m of (board.members ?? []) as BoardMember[]) {
      map.set(m.userId, m.name)
    }
    return map
  }, [board.members])

  const deletingCardId = deleteCard.isPending && deleteCard.variables != null ? deleteCard.variables : null

  return (
    <>
      <DndContext sensors={sensors} onDragEnd={onDragEnd}>
        <div className="flex gap-4 overflow-x-auto pb-4 [-ms-overflow-style:none] [scrollbar-width:thin]">
          {columns.map(({ column, cards }) => {
            return (
              <KanbanColumn
                key={column.id}
                column={column}
                cards={cards}
                memberNameById={memberNameById}
                onAddCard={onAddCard}
                addPending={creatingColumnId === column.id}
                onEditCard={onEditCard}
                onDeleteCard={onDeleteCard}
                deletingCardId={deletingCardId}
              />
            )
          })}
          <div className="flex w-72 shrink-0 flex-col rounded-2xl border border-dashed border-aligno-border bg-aligno-surface/40 p-3">
            {columnOpen ? (
              <div className="space-y-2">
                <input
                  value={columnDraft}
                  onChange={(e) => setColumnDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && columnDraft.trim()) createColumn.mutate(columnDraft)
                    if (e.key === 'Escape') {
                      setColumnOpen(false)
                      setColumnDraft('')
                    }
                  }}
                  placeholder="Column name"
                  disabled={createColumn.isPending}
                  className="aligno-input py-2 text-sm"
                  autoFocus
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={createColumn.isPending || !columnDraft.trim()}
                    onClick={() => createColumn.mutate(columnDraft)}
                    className="aligno-btn-primary flex-1 py-2 text-xs"
                  >
                    Add column
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setColumnOpen(false)
                      setColumnDraft('')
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
                onClick={() => setColumnOpen(true)}
                className="w-full flex-1 rounded-xl border border-dashed border-aligno-border py-10 text-sm font-medium text-aligno-muted transition-colors hover:border-aligno-accent/40 hover:text-slate-300"
              >
                + Add column
              </button>
            )}
          </div>
        </div>
      </DndContext>

      {editingCard ? (
        <CardEditModal
          key={editingCard.id}
          card={editingCard}
          saving={updateCard.isPending}
          onClose={() => setEditingCard(null)}
          onSave={onSaveEdit}
        />
      ) : null}
    </>
  )
})

function parseCardId(id: string): number | null {
  if (!id.startsWith('card-')) return null
  const n = Number(id.slice('card-'.length))
  return Number.isFinite(n) ? n : null
}

function parseColumnId(id: string): number | null {
  if (!id.startsWith('column-')) return null
  const n = Number(id.slice('column-'.length))
  return Number.isFinite(n) ? n : null
}

function findCard(board: BoardDetail, cardId: number): Card | null {
  for (const c of board.columns) {
    const card = c.cards.find((x) => x.id === cardId)
    if (card) return card
  }
  return null
}

function parseCardColumnId(board: BoardDetail, overId: string): number | null {
  const overCardId = parseCardId(overId)
  if (!overCardId) return null
  const overCard = findCard(board, overCardId)
  return overCard ? overCard.columnId : null
}

function computeTargetPosition(
  board: BoardDetail,
  activeCardId: number,
  targetColumnId: number,
  overId: string,
): number {
  const targetCol = board.columns.find((c) => c.column.id === targetColumnId)
  if (!targetCol) return 0

  const cards = [...targetCol.cards].filter((c) => c.id !== activeCardId).sort((a, b) => a.position - b.position)
  const overCardId = parseCardId(overId)
  if (!overCardId) return cards.length

  const idx = cards.findIndex((c) => c.id === overCardId)
  return idx === -1 ? cards.length : idx
}

function mergeServerCard(prev: BoardDetail, card: Card): BoardDetail {
  // Shallow-clone board structure; only touch columns involved.
  const next: BoardDetail = { ...prev, columns: prev.columns.map((c) => ({ column: c.column, cards: c.cards })) }

  let fromColIdx = -1
  let fromCardIdx = -1
  for (let i = 0; i < next.columns.length; i++) {
    const idx = next.columns[i].cards.findIndex((c) => c.id === card.id)
    if (idx !== -1) {
      fromColIdx = i
      fromCardIdx = idx
      break
    }
  }

  const destColIdx = next.columns.findIndex((c) => c.column.id === card.columnId)

  if (fromColIdx !== -1) {
    const oldWrap = next.columns[fromColIdx]
    const newCards = oldWrap.cards.slice()
    newCards.splice(fromCardIdx, 1)
    next.columns[fromColIdx] = { ...oldWrap, cards: newCards }
  }

  if (destColIdx !== -1) {
    const destWrap = next.columns[destColIdx]
    const newCards = destWrap.cards.slice()
    newCards.push(card)
    next.columns[destColIdx] = { ...destWrap, cards: newCards }
  }

  // normalize positions within affected columns only
  if (fromColIdx !== -1) {
    const w = next.columns[fromColIdx]
    const sorted = w.cards.slice().sort((a, b) => a.position - b.position)
    sorted.forEach((c, i) => (c.position = i))
    next.columns[fromColIdx] = { ...w, cards: sorted }
  }
  if (destColIdx !== -1 && destColIdx !== fromColIdx) {
    const w = next.columns[destColIdx]
    const sorted = w.cards.slice().sort((a, b) => a.position - b.position)
    sorted.forEach((c, i) => (c.position = i))
    next.columns[destColIdx] = { ...w, cards: sorted }
  }

  return next
}

function optimisticMove(
  prev: BoardDetail,
  cardId: number,
  targetColumnId?: number,
  targetPos?: number,
): BoardDetail {
  const next: BoardDetail = { ...prev, columns: prev.columns.map((c) => ({ column: c.column, cards: c.cards })) }

  let fromColIdx = -1
  let fromCardIdx = -1
  let moving: Card | null = null
  for (let i = 0; i < next.columns.length; i++) {
    const idx = next.columns[i].cards.findIndex((c) => c.id === cardId)
    if (idx !== -1) {
      fromColIdx = i
      fromCardIdx = idx
      moving = next.columns[i].cards[idx]
      break
    }
  }
  if (!moving) return prev

  const destColumnId = targetColumnId ?? moving.columnId
  const destColIdx = next.columns.findIndex((c) => c.column.id === destColumnId)
  if (destColIdx === -1) return prev

  // remove from source
  {
    const w = next.columns[fromColIdx]
    const newCards = w.cards.slice()
    newCards.splice(fromCardIdx, 1)
    next.columns[fromColIdx] = { ...w, cards: newCards }
  }

  // insert into dest
  {
    const w = next.columns[destColIdx]
    const newCards = w.cards.slice()
    const pos = targetPos ?? newCards.length
    const clamped = Math.min(Math.max(pos, 0), newCards.length)
    const updated: Card = { ...moving, columnId: destColumnId }
    newCards.splice(clamped, 0, updated)
    next.columns[destColIdx] = { ...w, cards: newCards }
  }

  // normalize only affected columns
  for (const idx of fromColIdx === destColIdx ? [fromColIdx] : [fromColIdx, destColIdx]) {
    const w = next.columns[idx]
    const sorted = w.cards.slice().sort((a, b) => a.position - b.position)
    sorted.forEach((c, i) => (c.position = i))
    next.columns[idx] = { ...w, cards: sorted }
  }

  return next
}

function optimisticPatchText(
  prev: BoardDetail,
  cardId: number,
  title?: string,
  description?: string,
): BoardDetail | null {
  const next: BoardDetail = { ...prev, columns: prev.columns.map((c) => ({ column: c.column, cards: c.cards })) }
  for (let i = 0; i < next.columns.length; i++) {
    const w = next.columns[i]
    const idx = w.cards.findIndex((c) => c.id === cardId)
    if (idx === -1) continue
    const newCards = w.cards.slice()
    const existing = newCards[idx]
    const patched: Card = { ...existing }
    if (title !== undefined) patched.title = title
    if (description !== undefined) {
      const d = description.trim()
      patched.description = d.length ? d : null
    }
    newCards[idx] = patched
    next.columns[i] = { ...w, cards: newCards }
    return next
  }
  return null
}

function removeCardFromBoard(prev: BoardDetail, cardId: number): BoardDetail {
  const next: BoardDetail = { ...prev, columns: prev.columns.map((c) => ({ column: c.column, cards: c.cards })) }
  for (let i = 0; i < next.columns.length; i++) {
    const w = next.columns[i]
    const idx = w.cards.findIndex((c) => c.id === cardId)
    if (idx === -1) continue
    const newCards = w.cards.slice()
    newCards.splice(idx, 1)
    // normalize this column only
    newCards.sort((a, b) => a.position - b.position)
    newCards.forEach((c, j) => (c.position = j))
    next.columns[i] = { ...w, cards: newCards }
    break
  }
  return next
}
