import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { boardApi } from '../services/boardApi'

export function DashboardPage() {
  const qc = useQueryClient()
  const [name, setName] = useState('')

  const boardsQuery = useQuery({
    queryKey: ['boards'],
    queryFn: () => boardApi.listBoards(),
    staleTime: 60_000,
  })

  const createMutation = useMutation({
    mutationFn: () => boardApi.createBoard({ name: name.trim() }),
    onSuccess: async () => {
      setName('')
      await qc.invalidateQueries({ queryKey: ['boards'] })
    },
  })

  return (
    <div className="space-y-10">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-white md:text-4xl">Your boards</h1>
          <p className="mt-2 max-w-lg text-sm text-aligno-muted">
            Spin up a space, invite teammates, and watch cards move in real time across the team.
          </p>
        </div>
        <form
          className="flex w-full flex-col gap-2 sm:flex-row sm:items-center lg:w-auto"
          onSubmit={(e) => {
            e.preventDefault()
            if (!name.trim()) return
            createMutation.mutate()
          }}
        >
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Name your next board"
            className="aligno-input w-full sm:w-64"
          />
          <button type="submit" disabled={createMutation.isPending || !name.trim()} className="aligno-btn-primary shrink-0">
            {createMutation.isPending ? 'Creating…' : 'Create board'}
          </button>
        </form>
      </div>

      {boardsQuery.isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="aligno-panel h-28 animate-pulse bg-aligno-elevated/50" />
          ))}
        </div>
      ) : null}
      {boardsQuery.isError ? (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          Could not load boards. Check that the API is running and you are signed in.
        </div>
      ) : null}

      {!boardsQuery.isLoading && !boardsQuery.isError && boardsQuery.data?.length === 0 ? (
        <div className="aligno-panel px-8 py-16 text-center">
          <p className="font-display text-lg text-slate-200">No boards yet</p>
          <p className="mt-2 text-sm text-aligno-muted">Create one above to start tracking work with your team.</p>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {boardsQuery.data?.map((b) => (
          <Link
            key={b.id}
            to={`/boards/${b.id}`}
            className="group aligno-panel block p-5 transition-[transform,border-color] hover:-translate-y-0.5 hover:border-aligno-accent/40"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="font-display text-lg font-semibold text-white group-hover:text-aligno-accent">{b.name}</div>
                <div className="mt-1 text-xs text-aligno-muted">Updated live · Board #{b.id}</div>
              </div>
              <span className="rounded-lg bg-aligno-accent/10 px-2 py-1 text-xs font-medium text-aligno-accent opacity-0 transition-opacity group-hover:opacity-100">
                Open →
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
