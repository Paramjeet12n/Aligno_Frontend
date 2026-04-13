import { useEffect, useState } from 'react'
import type { PresenceSnapshot } from '../types/presence'
import { wsService } from '../services/wsService'

export function useBoardPresence(boardId: string, token: string | null) {
  const [snapshot, setSnapshot] = useState<PresenceSnapshot | null>(null)

  useEffect(() => {
    if (!token || !boardId) return

    let alive = true
    let handle: { unsubscribe: () => void } | null = null

    wsService
      .subscribePresence(boardId, (s) => {
        if (!alive) return
        setSnapshot(s)
      })
      .then((h) => {
        if (!alive) {
          h.unsubscribe()
          return
        }
        handle = h
      })
      .catch(() => {
        // ignore (REST still works)
      })

    return () => {
      alive = false
      handle?.unsubscribe()
    }
  }, [boardId, token])

  return snapshot
}

