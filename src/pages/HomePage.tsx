import { Link } from 'react-router-dom'
import { ProgressBar } from '../components/ProgressBar'
import { useProgress } from '../context/useProgress'
import { BUILD_CASES } from '../data/cases'
import { MODULES } from '../data/modules'

export function HomePage() {
  const { overall, moduleRatio, state } = useProgress()
  const solvedCases = BUILD_CASES.filter((item) => state.cases[item.id]).length

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-line bg-panel p-6 md:p-8">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-gold">
          DevOps · Declarative Pipeline
        </p>
        <h1 className="max-w-3xl text-3xl font-semibold tracking-tight md:text-4xl">
          Jenkins Practice
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted md:text-base">
          Referencia rápida e interactiva para migrar CI/CD a Jenkins. Salta a
          cualquier módulo, toca el <code className="font-mono">Jenkinsfile</code> y cierra mini-retos sin muros
          de texto. Basado en los tutoriales oficiales, recortado para uso diario.
        </p>
        <div className="mt-5 max-w-md">
          <ProgressBar value={overall} label="Progreso total" />
        </div>
        <p className="mt-3 text-xs text-muted">
          Atajo: <kbd className="rounded border border-line px-1.5 py-0.5 font-mono">Ctrl</kbd>
          {' + '}
          <kbd className="rounded border border-line px-1.5 py-0.5 font-mono">K</kbd>
          {' '}para buscar directivas y tips.
        </p>
      </section>

      <Link
        to="/rompe-y-arregla"
        className="block rounded-xl border border-accent/60 bg-panel p-4 transition hover:border-accent md:p-6"
      >
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="font-mono text-xs text-accent">✕ FAILURE</span>
          <span className="text-xs text-muted">
            {solvedCases} de {BUILD_CASES.length} casos
          </span>
        </div>
        <h2 className="text-lg font-semibold">Rompe y arregla</h2>
        <p className="mt-1 text-sm text-muted">
          Abre un build en rojo, encuentra la línea culpable en el log y ponlo en verde.
        </p>
      </Link>

      <section>
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-gold">
          9 módulos
        </h2>
        <div className="grid gap-3 md:grid-cols-2">
          {MODULES.map((module) => {
            const ratio = moduleRatio(module.id)
            return (
              <Link
                key={module.id}
                to={`/modulo/${module.slug}`}
                className="rounded-xl border border-line bg-panel p-4 transition hover:border-gold/50"
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="font-mono text-xs text-gold">M{module.number}</span>
                  <span className="text-xs text-muted">{module.minutes} min</span>
                </div>
                <h3 className="text-base font-semibold">{module.shortTitle}</h3>
                <p className="mt-1 text-sm text-muted">{module.title}</p>
                <div className="mt-3">
                  <ProgressBar value={ratio} />
                </div>
              </Link>
            )
          })}
        </div>
      </section>
    </div>
  )
}
