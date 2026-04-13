import { startTransition, useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import type { BoardDetail, BoardEvent, Card, Column } from '../types/board'
import { wsService } from '../services/wsService'

export function useBoardRealtime(boardId: string, token: string | null) {
  const qc = useQueryClient()

  useEffect(() => {
    if (!token || !boardId) return

    let alive = true
    let handle: { unsubscribe: () => void } | null = null

    wsService
      .subscribeBoard(boardId, (event) => {
        if (!alive) return
        if (event.type === 'column_sync') {
          startTransition(() => {
            qc.setQueryData<BoardDetail>(['board', boardId], (prev) =>
              prev ? applyColumnSync(prev, event.payload) : prev,
            )
          })
          return
        }
        startTransition(() => {
          qc.setQueryData<BoardDetail>(['board', boardId], (prev) =>
            prev ? applyEvent(prev, event) : prev,
          )
        })
      })
      .then((h) => {
        if (!alive) {
          h.unsubscribe()
          return
        }
        handle = h
      })
      .catch(() => {
        // If WS is down, do nothing here: the WS client auto-reconnects.
        // Aggressive polling causes big rerenders and makes dragging feel sluggish.
      })

    return () => {
      alive = false
      handle?.unsubscribe()
    }
  }, [boardId, qc, token])
}

function applyColumnSync(prev: BoardDetail, columns: Column[]): BoardDetail {
  // Shallow clone; keep existing cards arrays mapped by column id.
  const cardsByCol = new Map<number, Card[]>()
  for (const wrap of prev.columns) {
    cardsByCol.set(wrap.column.id, wrap.cards)
  }
  return {
    ...prev,
    columns: columns.map((col) => ({ column: col, cards: cardsByCol.get(col.id) ?? [] })),
  }
}

function applyEvent(prev: BoardDetail, event: BoardEvent): BoardDetail {
  const next: BoardDetail = { ...prev, columns: prev.columns.map((c) => ({ column: c.column, cards: c.cards })) }

  if (event.type === 'card_deleted') {
    const id = typeof event.payload === 'number' ? event.payload : Number(event.payload)
    if (!Number.isFinite(id)) return prev
    for (let i = 0; i < next.columns.length; i++) {
      const w = next.columns[i]
      const idx = w.cards.findIndex((c) => c.id === id)
      if (idx === -1) continue
      const newCards = w.cards.slice()
      newCards.splice(idx, 1)
      newCards.sort((a, b) => a.position - b.position)
      newCards.forEach((c, j) => (c.position = j))
      next.columns[i] = { ...w, cards: newCards }
      break
    }
    return next
  }

  const card = event.payload as Card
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
    const w = next.columns[fromColIdx]
    const newCards = w.cards.slice()
    newCards.splice(fromCardIdx, 1)
    next.columns[fromColIdx] = { ...w, cards: newCards }
  }
  if (destColIdx !== -1) {
    const w = next.columns[destColIdx]
    const newCards = w.cards.slice()
    newCards.push(card)
    // normalize dest only
    newCards.sort((a, b) => a.position - b.position)
    newCards.forEach((c, j) => (c.position = j))
    next.columns[destColIdx] = { ...w, cards: newCards }
  }
  return next
}
