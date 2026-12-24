import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { SEARCH_INDEX } from '../data/searchIndex'
import { searchCurriculum } from '../lib/search'

type SearchPaletteProps = {
  onClose: () => void
}

const KIND_LABEL: Record<string, string> = {
  module: 'Módulo',
  directive: 'Directiva',
  tip: 'Tip',
  recipe: 'Receta',
  case: 'Caso',
}

export function SearchPalette({ onClose }: SearchPaletteProps) {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const results = useMemo(() => searchCurriculum(query, SEARCH_INDEX), [query])

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  function go(href: string) {
    navigate(href)
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 px-4 pt-[12vh]"
      role="dialog"
      aria-modal="true"
      aria-label="Búsqueda rápida"
      onClick={onClose}
      onKeyDown={(event) => {
        if (event.key === 'Escape') onClose()
      }}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-line bg-panel shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <input
          autoFocus
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setActive(0)
          }}
          onKeyDown={(event) => {
            if (event.key === 'Escape') onClose()
            if (event.key === 'ArrowDown') {
              event.preventDefault()
              setActive((value) => Math.min(results.length - 1, value + 1))
            }
            if (event.key === 'ArrowUp') {
              event.preventDefault()
              setActive((value) => Math.max(0, value - 1))
            }
            if (event.key === 'Enter' && results[active]) {
              go(results[active].href)
            }
          }}
          placeholder="Busca when, withCredentials, Replay, Maven…"
          className="w-full border-b border-line bg-transparent px-4 py-3 text-base outline-none placeholder:text-muted"
          aria-label="Buscar en el currículo"
        />
        <ul className="max-h-80 overflow-y-auto py-2">
          {results.length === 0 ? (
            <li className="px-4 py-6 text-sm text-muted">Sin resultados.</li>
          ) : (
            results.map((hit, index) => (
              <li key={hit.id}>
                <button
                  type="button"
                  onMouseEnter={() => setActive(index)}
                  onClick={() => go(hit.href)}
                  className={`flex w-full items-start justify-between gap-3 px-4 py-2 text-left ${
                    index === active ? 'bg-raised' : ''
                  }`}
                >
                  <span>
                    <span className="block text-sm font-medium">{hit.title}</span>
                    <span className="block text-xs text-muted">{hit.subtitle}</span>
                  </span>
                  <span className="shrink-0 rounded-full border border-line px-2 py-0.5 text-[10px] uppercase tracking-wide text-gold">
                    {KIND_LABEL[hit.kind]}
                  </span>
                </button>
              </li>
            ))
          )}
        </ul>
        <div className="border-t border-line px-4 py-2 text-[11px] text-muted">
          Enter para abrir · Esc para cerrar · Ctrl+K
        </div>
      </div>
    </div>
  )
}
