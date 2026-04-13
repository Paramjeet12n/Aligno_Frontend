export type InvitePreview = {
  boardName: string | null
  requiresPassword: boolean
  active: boolean
}

export type JoinBoardResult = {
  boardId: number
  boardName: string
  /** ALREADY_MEMBER | PENDING_APPROVAL */
  status: string
}

export type CreateInviteResult = {
  token: string
  joinPath: string
}
