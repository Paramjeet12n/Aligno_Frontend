export type BoardSummary = {
  id: number
  name: string
  createdAt: string
  ownerId: number
}

export type Column = {
  id: number
  boardId: number
  name: string
  position: number
}

export type Card = {
  id: number
  columnId: number
  title: string
  description: string | null
  assignedUserId: number | null
  createdById?: number
  updatedById?: number | null
  position: number
  createdAt: string
  updatedAt: string
}

export type CardComment = {
  id: number
  cardId: number
  userId: number
  userName: string
  text: string
  timestamp: string
}

export type BoardMember = {
  userId: number
  name: string
  email: string
  role: 'OWNER' | 'ADMIN' | 'MEMBER'
}

export type BoardDetail = {
  id: number
  name: string
  createdAt: string
  ownerId: number
  yourRole: 'OWNER' | 'ADMIN' | 'MEMBER'
  /** Only the board owner can manage invite links. */
  canManageInvites?: boolean
  /** True if the requesting user is the board owner. */
  isOwner?: boolean
  columns: { column: Column; cards: Card[] }[]
  members?: BoardMember[]
}

export type CreateBoardInput = { name: string }
export type CreateColumnInput = { boardId: number; name: string; position?: number }
export type CreateCardInput = {
  columnId: number
  title: string
  description?: string
  assignedUserId?: number | null
  position?: number
}
export type UpdateCardInput = {
  title?: string
  description?: string
  assignedUserId?: number | null
  columnId?: number
  position?: number
}

export type BoardEvent =
  | { type: 'card_created' | 'card_updated' | 'card_moved'; boardId: number; actorUserId: number; timestamp: string; payload: Card }
  | { type: 'card_deleted'; boardId: number; actorUserId: number; timestamp: string; payload: number }
  | { type: 'column_sync'; boardId: number; actorUserId: number; timestamp: string; payload: Column[] }

