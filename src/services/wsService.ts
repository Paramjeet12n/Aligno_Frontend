import SockJS from 'sockjs-client'
import { Client } from '@stomp/stompjs'
import type { BoardEvent } from '../types/board'
import { API_BASE_URL } from './apiClient'

const rawWsBase = import.meta.env.VITE_WS_BASE_URL ?? API_BASE_URL
// SockJS expects an http(s) URL, even though it upgrades to websockets under the hood.
// Allow users to configure ws(s)://... as well and normalize it.
const wsBase = rawWsBase.replace(/^ws(s?):\/\//i, 'http$1://')
const TOKEN_KEY = 'aligno_token'

export type SubscriptionHandle = { unsubscribe: () => void }

export class WsService {
  private client: Client | null = null
  private connectPromise: Promise<void> | null = null
  private connected = false
  private statusListeners = new Set<(connected: boolean) => void>()

  private setConnected(v: boolean) {
    if (this.connected === v) return
    this.connected = v
    for (const cb of this.statusListeners) cb(v)
  }

  /** Drop STOMP connection (e.g. on logout). Next subscribe reconnects with a fresh token. */
  reset(): void {
    try {
      void this.client?.deactivate()
    } catch {
      /* ignore */
    }
    this.client = null
    this.connectPromise = null
    this.setConnected(false)
  }

  onStatus(cb: (connected: boolean) => void): () => void {
    this.statusListeners.add(cb)
    cb(this.connected)
    return () => this.statusListeners.delete(cb)
  }

  isConnected(): boolean {
    return this.connected
  }

  connect(): Promise<void> {
    if (this.client?.connected) return Promise.resolve()
    if (this.connectPromise) return this.connectPromise

    this.connectPromise = new Promise<void>((resolve, reject) => {
      const client = new Client({
        webSocketFactory: () => new SockJS(`${wsBase}/ws`) as never,
        reconnectDelay: 500,
        heartbeatIncoming: 10000,
        heartbeatOutgoing: 10000,
        beforeConnect: (c) => {
          const t = localStorage.getItem(TOKEN_KEY)
          c.connectHeaders = t ? { Authorization: `Bearer ${t}` } : {}
        },
        onConnect: () => {
          this.setConnected(true)
          resolve()
        },
        onDisconnect: () => {
          this.setConnected(false)
        },
        onWebSocketClose: () => {
          this.setConnected(false)
        },
        onStompError: (frame) => {
          this.setConnected(false)
          reject(new Error(frame.headers.message ?? 'STOMP error'))
        },
      })
      client.activate()
      this.client = client
    }).finally(() => {
      this.connectPromise = null
    })

    return this.connectPromise
  }

  async subscribeBoard(boardId: string, onEvent: (e: BoardEvent) => void): Promise<SubscriptionHandle> {
    await this.connect()
    if (!this.client) throw new Error('WS client not initialized')

    const sub = this.client.subscribe(`/topic/board/${boardId}`, (msg) => {
      try {
        const parsed = JSON.parse(msg.body) as BoardEvent
        onEvent(parsed)
      } catch {
        // ignore bad payloads
      }
    })

    return { unsubscribe: () => sub.unsubscribe() }
  }

  async subscribePresence(
    boardId: string,
    onSnapshot: (s: import('../types/presence').PresenceSnapshot) => void,
  ): Promise<SubscriptionHandle> {
    await this.connect()
    if (!this.client) throw new Error('WS client not initialized')

    const sub = this.client.subscribe(`/topic/board/${boardId}/presence`, (msg) => {
      try {
        const parsed = JSON.parse(msg.body) as import('../types/presence').PresenceSnapshot
        onSnapshot(parsed)
      } catch {
        // ignore
      }
    })

    return { unsubscribe: () => sub.unsubscribe() }
  }
}

export const wsService = new WsService()
