import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigationType } from 'react-router-dom'
import { BUILD_CASES } from '../data/cases'
import { MODULES } from '../data/modules'
import { useProgress } from '../context/useProgress'
import { ProgressBar } from './ProgressBar'
import { SearchPalette } from './SearchPalette'

export function AppShell() {
  const { overall, moduleRatio, state } = useProgress()
  const [searchOpen, setSearchOpen] = useState(false)
  const [navOpen, setNavOpen] = useState(false)
  const { pathname, search } = useLocation()
  const navigationType = useNavigationType()

  useEffect(() => {
    if (navigationType === 'POP' || search.includes('focus=')) return
    window.scrollTo(0, 0)
  }, [navigationType, pathname, search])

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setSearchOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div className="min-h-screen bg-ink text-text">
      <header className="sticky top-0 z-40 border-b border-line bg-ink/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
          <button
            type="button"
            className="rounded-lg border border-line px-2 py-1 text-sm md:hidden"
            onClick={() => setNavOpen((value) => !value)}
            aria-label="Abrir módulos"
          >
            Módulos
          </button>
          <Link to="/" className="font-semibold tracking-tight">
            Jenkins <span className="text-gold">Practice</span>
          </Link>
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="ml-auto flex min-w-0 flex-1 items-center justify-between rounded-lg border border-line bg-panel px-3 py-2 text-left text-sm text-muted md:max-w-md"
            aria-label="Abrir búsqueda rápida"
          >
            <span className="truncate">Buscar when, agent, Replay…</span>
            <span className="hidden font-mono text-[11px] md:inline">Ctrl+K</span>
          </button>
        </div>
        <div className="mx-auto max-w-6xl px-4 pb-3">
          <ProgressBar value={overall} label="Progreso" />
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-6 md:grid-cols-[240px_minmax(0,1fr)]">
        <aside
          className={`${navOpen ? 'block' : 'hidden'} md:block`}
        >
          <nav className="space-y-1 rounded-xl border border-line bg-panel p-2">
            {MODULES.map((module) => (
              <NavLink
                key={module.id}
                to={`/modulo/${module.slug}`}
                onClick={() => setNavOpen(false)}
                className={({ isActive }) =>
                  `block rounded-lg px-3 py-2 text-sm ${
                    isActive ? 'bg-raised text-gold' : 'text-muted hover:text-text'
                  }`
                }
              >
                <span className="font-mono text-[11px]">M{module.number}</span>{' '}
                {module.shortTitle}
                <span className="mt-1 block h-1 overflow-hidden rounded-full bg-ink">
                  <span
                    className="block h-full bg-gold/80"
                    style={{ width: `${Math.round(moduleRatio(module.id) * 100)}%` }}
                  />
                </span>
              </NavLink>
            ))}
            <NavLink
              to="/rompe-y-arregla"
              onClick={() => setNavOpen(false)}
              className={({ isActive }) =>
                `flex items-center justify-between rounded-lg border-t border-line px-3 py-2 text-sm ${
                  isActive ? 'bg-raised text-gold' : 'text-muted hover:text-text'
                }`
              }
            >
              Rompe y arregla
              <span className="font-mono text-[11px]">
                {BUILD_CASES.filter((item) => state.cases[item.id]).length}/{BUILD_CASES.length}
              </span>
            </NavLink>
          </nav>
        </aside>
        <main className="min-w-0">
          <Outlet />
        </main>
      </div>

      {searchOpen ? <SearchPalette onClose={() => setSearchOpen(false)} /> : null}
    </div>
  )
}
