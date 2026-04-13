import type { ReactNode } from 'react'
import { useState } from 'react'
import { Link } from 'react-router-dom'

export function LandingPage() {
  const [origin] = useState(() => (typeof window !== 'undefined' ? window.location.origin : ''))

  return (
    <div className="landing-root text-slate-200">
      {/* Hero */}
      <section className="relative overflow-hidden px-4 pb-20 pt-6 sm:pb-28 sm:pt-10 md:pt-14">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage: `linear-gradient(rgba(62, 232, 181, 0.03) 1px, transparent 1px),
              linear-gradient(90deg, rgba(62, 232, 181, 0.03) 1px, transparent 1px)`,
            backgroundSize: '48px 48px',
          }}
        />
        <div className="pointer-events-none absolute -right-20 top-20 h-96 w-96 rounded-full bg-aligno-accent/10 blur-[100px]" />
        <div className="pointer-events-none absolute -left-32 bottom-0 h-80 w-80 rounded-full bg-sky-500/10 blur-[90px]" />

        <div className="relative mx-auto max-w-6xl">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-aligno-accent/25 bg-aligno-accent/5 px-3 py-1 text-xs font-medium uppercase tracking-[0.2em] text-aligno-accent">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-aligno-accent opacity-40" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-aligno-accent" />
            </span>
            Live collaboration
          </p>

          <h1 className="font-display max-w-4xl text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-5xl md:text-6xl lg:text-[3.5rem]">
            Boards that move{' '}
            <span className="bg-gradient-to-r from-aligno-accent via-emerald-300 to-sky-400 bg-clip-text text-transparent">
              in real time
            </span>
            — with anyone you invite.
          </h1>

          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-aligno-muted sm:text-xl">
            Aligno is built for teams who actually work together: share a secure invite link, bring people
            onto the same board, and watch cards and columns sync instantly. No “real-time” label without real
            collaboration.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Link to="/register" className="aligno-btn-primary px-8 py-3 text-base shadow-lg shadow-aligno-accent/15">
              Start free
            </Link>
            <Link to="/login" className="aligno-btn-ghost px-8 py-3 text-base">
              I have an account
            </Link>
          </div>

          {/* Invite mock */}
          <div className="relative mx-auto mt-16 max-w-2xl lg:mx-0 lg:mt-20">
            <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-aligno-accent/20 via-transparent to-sky-500/20 opacity-60 blur-sm" />
            <div className="relative aligno-panel border-aligno-border/80 p-4 sm:p-5">
              <p className="text-xs font-medium uppercase tracking-wider text-aligno-muted">Invite link · share with your team</p>
              <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
                <code className="flex-1 truncate rounded-xl bg-aligno-bg px-4 py-3 text-left font-mono text-sm text-aligno-accent">
                  {origin || '…'}/join/<span className="text-slate-500">••••••••</span>
                </code>
                <span className="shrink-0 rounded-xl border border-aligno-accent/40 bg-aligno-accent/10 px-4 py-3 text-center text-xs font-semibold text-aligno-accent">
                  Copy & share
                </span>
              </div>
              <p className="mt-3 text-xs text-aligno-muted">
                Optional password on the link · teammates sign in (or register) · they land on your board ready to
                collaborate.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Live board preview */}
      <section className="border-y border-aligno-border/60 bg-aligno-surface/30 px-4 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col gap-10 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-md">
              <h2 className="font-display text-2xl font-semibold text-white sm:text-3xl">Everyone sees the same board</h2>
              <p className="mt-4 text-aligno-muted">
                Drag a card, add a column, edit a title — updates propagate over the wire so your squad stays aligned
                without refresh wars or “did you see my message?”
              </p>
            </div>
            <div className="landing-board-demo relative flex min-h-[220px] flex-1 gap-3 overflow-x-auto pb-2 lg:justify-end">
              <MiniColumn title="Backlog" accent="border-slate-600" delay={0} />
              <MiniColumn title="In progress" accent="border-aligno-accent/50" delay={150} live />
              <MiniColumn title="Done" accent="border-emerald-600/40" delay={300} />
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="px-4 py-20 sm:py-24">
        <div className="mx-auto max-w-6xl">
          <h2 className="font-display text-center text-2xl font-semibold text-white sm:text-3xl">
            Collaboration, not solo mode
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-center text-aligno-muted">
            Every role on the team can participate — owners, board admins, and members you invite through your link.
          </p>
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <FeatureCard
              icon={<IconLink />}
              title="Invite links"
              body="Generate a link from any board you can manage. Share it in Slack, email, or docs — one tap to join the same workspace."
            />
            <FeatureCard
              icon={<IconBolt />}
              title="Realtime sync"
              body="WebSocket-backed updates mean the board is a shared living document, not a static export."
            />
            <FeatureCard
              icon={<IconUsers />}
              title="Built for groups"
              body="Multiple users, roles, and optional invite passwords so you control who gets in — without blocking real teamwork."
            />
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 pb-20">
        <div className="relative mx-auto max-w-4xl overflow-hidden rounded-3xl border border-aligno-accent/30 bg-gradient-to-br from-aligno-accent/10 via-aligno-surface to-aligno-bg px-8 py-14 text-center sm:px-12 sm:py-16">
          <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-aligno-accent/20 blur-3xl" />
          <h2 className="relative font-display text-2xl font-bold text-white sm:text-3xl">
            Ready to share your first board?
          </h2>
          <p className="relative mx-auto mt-4 max-w-lg text-aligno-muted">
            Create an account, spin up a board, and send an invite link. That’s what Aligno is for.
          </p>
          <div className="relative mt-8 flex flex-wrap justify-center gap-3">
            <Link to="/register" className="aligno-btn-primary px-8 py-3 text-base">
              Create free account
            </Link>
            <Link to="/login" className="aligno-btn-ghost border-white/10 px-8 py-3 text-base text-white hover:bg-white/5">
              Log in
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-aligno-border/60 px-4 py-8 text-center text-xs text-aligno-muted">
        Aligno — Kanban with invites and live updates.
      </footer>
    </div>
  )
}

function MiniColumn({ title, accent, delay, live }: { title: string; accent: string; delay: number; live?: boolean }) {
  return (
    <div
      className={`flex w-[140px] shrink-0 flex-col rounded-xl border bg-aligno-bg/80 p-2 shadow-lg sm:w-[160px] ${accent}`}
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="mb-2 flex items-center justify-between gap-1">
        <span className="truncate text-[10px] font-semibold uppercase tracking-wide text-slate-400">{title}</span>
        {live ? (
          <span className="shrink-0 rounded bg-aligno-accent/20 px-1.5 py-0.5 text-[8px] font-bold uppercase text-aligno-accent">
            Live
          </span>
        ) : null}
      </div>
      <div
        className="landing-card-float mb-1.5 h-9 rounded-lg border border-aligno-border/80 bg-aligno-elevated/80"
        style={{ animationDelay: `${delay + 50}ms` }}
      />
      <div
        className="landing-card-float h-9 rounded-lg border border-aligno-border/60 bg-aligno-surface/90"
        style={{ animationDelay: `${delay + 120}ms` }}
      />
    </div>
  )
}

function FeatureCard({ icon, title, body }: { icon: ReactNode; title: string; body: string }) {
  return (
    <div className="aligno-panel group p-6 transition-[border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-aligno-accent/35">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-aligno-accent/10 text-aligno-accent transition-colors group-hover:bg-aligno-accent/15">
        {icon}
      </div>
      <h3 className="mt-4 font-display text-lg font-semibold text-white">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-aligno-muted">{body}</p>
    </div>
  )
}

function IconLink() {
  return (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
      />
    </svg>
  )
}

function IconBolt() {
  return (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
    </svg>
  )
}

function IconUsers() {
  return (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
      />
    </svg>
  )
}
