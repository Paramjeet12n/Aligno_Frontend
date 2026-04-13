export type PresenceUser = {
  userId: number
  name: string
}

export type PresenceSnapshot = {
  boardId: number
  timestamp: string
  users: PresenceUser[]
}

