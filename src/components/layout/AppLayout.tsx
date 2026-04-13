import { Link, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'

export function AppLayout() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const isAuthPage = location.pathname === '/login' || location.pathname === '/register'
  const isLanding = location.pathname === '/'
  const isBoard = /^\/boards\/\d+/.test(location.pathname)

  return (
    <div className="flex min-h-full flex-col">
      <header className="sticky top-0 z-40 border-b border-aligno-border/80 bg-aligno-bg/75 backdrop-blur-md">
        <div
          className={`mx-auto flex items-center justify-between gap-4 px-4 py-3 ${isBoard ? 'max-w-[min(100%,1600px)]' : 'max-w-6xl'}`}
        >
          <Link to={user ? '/dashboard' : '/'} className="group flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-aligno-accent to-emerald-600 text-sm font-bold text-aligno-bg shadow-lg shadow-aligno-accent/20">
              A
            </span>
            <span className="font-display text-lg font-semibold tracking-tight text-white group-hover:text-aligno-accent">
              Aligno
            </span>
          </Link>
          <nav className="flex items-center gap-2 text-sm">
            {user ? (
              <>
                <Link
                  to="/dashboard"
                  className={`rounded-lg px-3 py-2 font-medium transition-colors ${
                    location.pathname.startsWith('/dashboard')
                      ? 'bg-aligno-elevated text-white'
                      : 'text-aligno-muted hover:bg-aligno-elevated/60 hover:text-slate-200'
                  }`}
                >
                  Boards
                </Link>
                {user.role === 'ADMIN' ? (
                  <Link
                    to="/admin/users"
                    className={`rounded-lg px-3 py-2 font-medium transition-colors ${
                      location.pathname.startsWith('/admin')
                        ? 'bg-aligno-elevated text-white'
                        : 'text-aligno-muted hover:bg-aligno-elevated/60 hover:text-slate-200'
                    }`}
                  >
                    Admin
                  </Link>
                ) : null}
                <span className="hidden h-6 w-px bg-aligno-border sm:block" aria-hidden />
                <span className="hidden max-w-[200px] truncate text-aligno-muted sm:inline md:max-w-xs">
                  {user.email}
                  {user.role === 'ADMIN' ? (
                    <span className="ml-2 rounded-md bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-200">
                      admin
                    </span>
                  ) : null}
                </span>
                <button type="button" onClick={logout} className="aligno-btn-ghost py-2 text-xs">
                  Log out
                </button>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className={`rounded-lg px-3 py-2 font-medium ${isAuthPage && location.pathname === '/login' ? 'bg-aligno-elevated text-white' : 'text-aligno-muted hover:text-white'}`}
                >
                  Login
                </Link>
                <Link to="/register" className="aligno-btn-primary py-2 text-xs">
                  Sign up
                </Link>
              </div>
            )}
          </nav>
        </div>
      </header>
      <main
        className={`mx-auto w-full flex-1 ${isLanding ? 'max-w-none px-0 py-0' : isBoard ? 'max-w-[min(100%,1600px)] px-4 py-8' : 'max-w-6xl px-4 py-8'}`}
      >
        <Outlet />
      </main>
    </div>
  )
}
