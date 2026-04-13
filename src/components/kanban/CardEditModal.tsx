import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { boardApi } from '../../services/boardApi'
import type { Card } from '../../types/board'

type Props = {
  card: Card
  saving: boolean
  onClose: () => void
  onSave: (cardId: number, title: string, description: string) => void
}

export function CardEditModal({ card, saving, onClose, onSave }: Props) {
  const qc = useQueryClient()
  const [title, setTitle] = useState(card.title)
  const [description, setDescription] = useState(card.description ?? '')
  const [commentText, setCommentText] = useState('')
  const [mobileTab, setMobileTab] = useState<'edit' | 'discussion'>('edit')

  const commentsQuery = useQuery({
    queryKey: ['card-comments', card.id],
    queryFn: () => boardApi.getComments(card.id),
    staleTime: 10000,
  })

  const addComment = useMutation({
    mutationFn: (text: string) => boardApi.addComment(card.id, text),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['card-comments', card.id] })
      setCommentText('')
    },
  })

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="card-edit-title"
    >
      <button
        type="button"
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        aria-label="Close dialog"
        onClick={onClose}
      />
      <div className="relative z-10 flex w-full max-w-2xl max-h-[90vh] flex-col overflow-hidden rounded-2xl border border-aligno-border bg-aligno-surface/95 shadow-[0_8px_32px_rgba(0,0,0,0.5)] backdrop-blur-md">
        
        {/* Header & Main Editing Form */}
        <div className="p-6 pb-4">
          <h2 id="card-edit-title" className="font-display text-lg font-semibold tracking-tight text-white mb-4">
            Edit card
          </h2>

          {/* Mobile tabs */}
          <div className="mb-4 flex gap-2 sm:hidden">
            <button
              type="button"
              onClick={() => setMobileTab('edit')}
              className={[
                'flex-1 rounded-xl border px-3 py-2 text-xs font-semibold',
                mobileTab === 'edit'
                  ? 'border-aligno-accent/40 bg-aligno-accent/10 text-white'
                  : 'border-aligno-border bg-aligno-bg/40 text-aligno-muted',
              ].join(' ')}
            >
              Edit
            </button>
            <button
              type="button"
              onClick={() => setMobileTab('discussion')}
              className={[
                'flex-1 rounded-xl border px-3 py-2 text-xs font-semibold',
                mobileTab === 'discussion'
                  ? 'border-aligno-accent/40 bg-aligno-accent/10 text-white'
                  : 'border-aligno-border bg-aligno-bg/40 text-aligno-muted',
              ].join(' ')}
            >
              Discussion
            </button>
          </div>

          <form
            id="card-form"
            className={['space-y-4', mobileTab !== 'edit' ? 'hidden sm:block' : 'block'].join(' ')}
            onSubmit={(e) => {
              e.preventDefault()
              const t = title.trim()
              if (!t) return
              onSave(card.id, t, description)
            }}
          >
            <label className="block">
              <span className="aligno-label">Title</span>
              <input
                className="aligno-input mt-1.5"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                autoFocus
                required
              />
            </label>
            <label className="block">
              <span className="aligno-label">Description</span>
              <textarea
                className="aligno-input mt-1.5 min-h-[100px] resize-y"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Optional details…"
              />
            </label>

            {/* Display Author if present */}
            {card.createdById && (
              <div className="text-xs text-aligno-muted">
                Task created by User #{card.createdById}
              </div>
            )}
          </form>
        </div>

        {/* Comments Section */}
        <div
          className={[
            'flex-1 overflow-y-auto border-t border-aligno-border/50 bg-aligno-bg/40 p-6',
            mobileTab !== 'discussion' ? 'hidden sm:block' : 'block',
          ].join(' ')}
        >
          <h3 className="font-display mb-4 text-sm font-semibold text-white">Discussion</h3>
          
          <div className="space-y-4">
            {commentsQuery.isLoading && <div className="text-sm text-aligno-muted">Loading comments...</div>}
            
            {commentsQuery.data?.map((comment) => (
              <div key={comment.id} className="flex gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-700 text-xs font-bold text-white uppercase">
                  {comment.userName.charAt(0)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="mb-0.5 flex items-baseline gap-2">
                    <span className="text-sm font-medium text-slate-200">{comment.userName}</span>
                    <span className="text-xs text-aligno-muted">
                      {new Date(comment.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <div className="rounded-xl rounded-tl-none bg-aligno-elevated px-4 py-2 text-sm text-slate-300">
                    {comment.text}
                  </div>
                </div>
              </div>
            ))}

            {commentsQuery.data?.length === 0 && (
              <div className="text-sm text-aligno-muted italic">No comments yet. Start the discussion!</div>
            )}
          </div>
        </div>

        {/* Footer (Comment Input + Save Card Buttons) */}
        <div className="border-t border-aligno-border/80 bg-aligno-surface p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <div className="flex-1 flex gap-2">
            <input 
              type="text" 
              className="aligno-input" 
              placeholder="Write a comment..." 
              value={commentText}
              onChange={e => setCommentText(e.target.value)}
              onKeyDown={e => {
                if(e.key === 'Enter' && commentText.trim() && !addComment.isPending) {
                  addComment.mutate(commentText)
                }
              }}
            />
            <button 
              className="aligno-btn bg-slate-700 text-white hover:bg-slate-600 disabled:opacity-50"
              disabled={!commentText.trim() || addComment.isPending}
              onClick={() => addComment.mutate(commentText)}
            >
              {addComment.isPending ? '...' : 'Post'}
            </button>
          </div>
          
          <div className="flex shrink-0 gap-2 justify-end">
            <button type="button" className="aligno-btn-ghost px-4 py-2 text-sm" onClick={onClose}>
              Cancel
            </button>
            <button form="card-form" type="submit" className="aligno-btn-primary px-4 py-2 text-sm" disabled={saving || !title.trim()}>
              {saving ? 'Saving…' : 'Save'}
            </button>
          </div>
        </div>

      </div>
    </div>
  )
}
