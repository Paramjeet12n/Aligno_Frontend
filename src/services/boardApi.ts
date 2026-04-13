import axios from 'axios'
import type { CreateInviteResult, InvitePreview, JoinBoardResult } from '../types/invite'
import type {
  BoardDetail,
  BoardSummary,
  Card,
  Column,
  CreateBoardInput,
  CreateCardInput,
  CreateColumnInput,
  UpdateCardInput,
} from '../types/board'
import { API_BASE_URL, apiClient } from './apiClient'
import type { JoinRequest } from '../types/joinRequests'

export const boardApi = {
  async listBoards(): Promise<BoardSummary[]> {
    const { data } = await apiClient.get<BoardSummary[]>('/boards')
    return data
  },
  async createBoard(input: CreateBoardInput): Promise<BoardSummary> {
    const { data } = await apiClient.post<BoardSummary>('/boards', input)
    return data
  },
  async getBoard(boardId: string): Promise<BoardDetail> {
    const { data } = await apiClient.get<BoardDetail>(`/boards/${boardId}`)
    return data
  },
  async createColumn(input: CreateColumnInput): Promise<Column> {
    const { data } = await apiClient.post<Column>('/columns', input)
    return data
  },
  async createCard(input: CreateCardInput): Promise<Card> {
    const { data } = await apiClient.post<Card>('/cards', input)
    return data
  },
  async updateCard(cardId: number, input: UpdateCardInput): Promise<Card> {
    const { data } = await apiClient.patch<Card>(`/cards/${cardId}`, input)
    return data
  },
  async deleteCard(cardId: number): Promise<void> {
    await apiClient.delete(`/cards/${cardId}`)
  },
  async previewInvite(token: string): Promise<InvitePreview> {
    const { data } = await axios.get<InvitePreview>(
      `${API_BASE_URL}/join/${encodeURIComponent(token)}/preview`,
    )
    return data
  },
  async joinBoard(token: string, password?: string): Promise<JoinBoardResult> {
    const { data } = await apiClient.post<JoinBoardResult>('/join', {
      token,
      password: password?.trim() || undefined,
    })
    return data
  },
  async createInvite(
    boardId: number,
    body?: { password?: string; label?: string; expiresInDays?: number },
  ): Promise<CreateInviteResult> {
    const { data } = await apiClient.post<CreateInviteResult>(`/boards/${boardId}/invites`, body ?? {})
    return data
  },
  async kickMember(boardId: number, userId: number): Promise<void> {
    await apiClient.delete(`/boards/${boardId}/members/${userId}`)
  },
  async deleteBoard(boardId: number): Promise<void> {
    await apiClient.delete(`/boards/${boardId}`)
  },
  async getComments(cardId: number): Promise<import('../types/board').CardComment[]> {
    const { data } = await apiClient.get(`/cards/${cardId}/comments`)
    return data
  },
  async addComment(cardId: number, text: string): Promise<import('../types/board').CardComment> {
    const { data } = await apiClient.post(`/cards/${cardId}/comments`, { text })
    return data
  },

  async listJoinRequests(boardId: number): Promise<JoinRequest[]> {
    const { data } = await apiClient.get<JoinRequest[]>(`/boards/${boardId}/join-requests`)
    return data
  },

  async approveJoinRequest(boardId: number, requestId: number): Promise<void> {
    await apiClient.post(`/boards/${boardId}/join-requests/${requestId}/approve`)
  },

  async rejectJoinRequest(boardId: number, requestId: number): Promise<void> {
    await apiClient.post(`/boards/${boardId}/join-requests/${requestId}/reject`)
  },
}

