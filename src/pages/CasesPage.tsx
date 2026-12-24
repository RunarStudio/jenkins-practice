import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { BuildCaseRunner } from '../components/BuildCaseRunner'
import { useProgress } from '../context/useProgress'
import { BUILD_CASES } from '../data/cases'

export function CasesPage() {
  const { caseId } = useParams()
  const { state, markCase } = useProgress()
  const [attempt, setAttempt] = useState(0)
  const current = BUILD_CASES.find((item) => item.id === caseId) ?? BUILD_CASES[0]
  const next = BUILD_CASES[current.number]
  const solved = Boolean(state.cases[current.id])

  return (
    <article className="min-w-0 space-y-6">
      <header className="space-y-3">
        <Link to="/" className="text-xs text-muted hover:text-gold">
          ← Mapa
        </Link>
        <h1 className="text-2xl font-semibold md:text-3xl">Rompe y arregla</h1>
        <p className="text-sm leading-6 text-muted">
          Un build en rojo y su log. Encuentra la línea culpable, elige el arreglo y ponlo en verde.
        </p>
        <nav aria-label="Casos" className="flex gap-2">
          {BUILD_CASES.map((item) => {
            const done = Boolean(state.cases[item.id])
            return (
              <Link
                key={item.id}
                to={`/rompe-y-arregla/${item.id}`}
                aria-current={item.id === current.id ? 'page' : undefined}
                aria-label={`Caso ${item.number}: ${item.title}${done ? ' (resuelto)' : ''}`}
                className={`flex h-10 flex-1 items-center justify-center gap-1 rounded-lg border font-mono text-sm ${
                  item.id === current.id ? 'border-gold bg-raised text-gold' : 'border-line bg-panel text-muted'
                }`}
              >
                {item.number}
                {done ? <span className="text-ok">✓</span> : null}
              </Link>
            )
          })}
        </nav>
      </header>

      <div>
        <p className="font-mono text-xs text-gold">
          Caso {current.number} de {BUILD_CASES.length}
          {solved ? <span className="text-ok"> · resuelto</span> : null}
        </p>
        <h2 className="mt-1 text-xl font-semibold">{current.title}</h2>
        <p className="mt-1 text-sm leading-6">{current.prompt}</p>
      </div>

      <BuildCaseRunner
        key={`${current.id}-${attempt}`}
        buildCase={current}
        onSolved={() => markCase(current.id)}
      />

      <nav className="flex items-center justify-between gap-3 border-t border-line pt-4 text-sm">
        <button
          type="button"
          className="text-muted hover:text-gold"
          onClick={() => {
            setAttempt((value) => value + 1)
            window.scrollTo(0, 0)
          }}
        >
          Empezar de nuevo
        </button>
        {next ? (
          <Link to={`/rompe-y-arregla/${next.id}`} className="text-gold">
            Caso {next.number} →
          </Link>
        ) : (
          <Link to="/" className="text-gold">
            Volver al mapa →
          </Link>
        )}
      </nav>
    </article>
  )
}
