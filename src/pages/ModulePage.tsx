import { useEffect } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { Checklist } from '../components/Checklist'
import { CodeBlock } from '../components/CodeBlock'
import { InlineCode } from '../components/InlineCode'
import { JenkinsfilePlayground } from '../components/JenkinsfilePlayground'
import { MigrationMap } from '../components/MigrationMap'
import { MiniChallenge } from '../components/MiniChallenge'
import { ProgressBar } from '../components/ProgressBar'
import { Summary30s } from '../components/Summary30s'
import { useProgress } from '../context/useProgress'
import { getAdjacentModules, getModuleBySlug } from '../data/modules'
import { getModuleProgress } from '../lib/progress'

export function ModulePage() {
  const { slug } = useParams()
  const [searchParams] = useSearchParams()
  const module = slug ? getModuleBySlug(slug) : undefined
  const { markSummarySeen, markPlaygroundTried, markChallenge, moduleRatio, state } =
    useProgress()

  useEffect(() => {
    if (module) markSummarySeen(module.id)
  }, [markSummarySeen, module])

  useEffect(() => {
    const focus = searchParams.get('focus')
    if (!focus) return
    const frame = window.requestAnimationFrame(() => {
      document.getElementById(focus)?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      })
    })
    return () => window.cancelAnimationFrame(frame)
  }, [searchParams, module])

  if (!module) {
    return (
      <div className="rounded-xl border border-line bg-panel p-6">
        <h1 className="text-xl font-semibold">Módulo no encontrado</h1>
        <Link to="/" className="mt-3 inline-block text-sm text-gold">
          Volver al mapa
        </Link>
      </div>
    )
  }

  const adjacent = getAdjacentModules(module.id)
  const progress = getModuleProgress(state, module.id)

  return (
    <article className="min-w-0 space-y-8">
      <header className="space-y-3">
        <Link to="/" className="text-xs text-muted hover:text-gold">
          ← Mapa
        </Link>
        <p className="font-mono text-xs text-gold">
          M{module.number} · {module.minutes} min
        </p>
        <h1 className="text-2xl font-semibold md:text-3xl">{module.title}</h1>
        <ProgressBar value={moduleRatio(module.id)} label="Progreso del módulo" />
      </header>

      <Summary30s summary={module.summary} />

      <div className="space-y-4">
        {module.blocks.map((block) => (
          <section
            key={block.id}
            id={block.id}
            className="scroll-mt-32 rounded-xl border border-line bg-panel p-4"
          >
            <h2 className="mb-2 text-base font-semibold">{block.title}</h2>
            <ul className="list-disc space-y-1 break-words pl-5 text-sm leading-6 text-text/90">
              {block.bullets.map((bullet) => (
                <li key={bullet}>
                  <InlineCode text={bullet} />
                </li>
              ))}
            </ul>
            {block.code ? (
              <div className="mt-3">
                <CodeBlock code={block.code} />
              </div>
            ) : null}
            {block.note ? (
              <p className="mt-3 text-xs leading-5 text-muted">
                <InlineCode text={block.note} />
              </p>
            ) : null}
          </section>
        ))}
      </div>

      {module.migration ? <MigrationMap rows={module.migration} /> : null}

      <JenkinsfilePlayground
        key={module.id}
        config={module.playground}
        onTried={() => markPlaygroundTried(module.id)}
      />

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-gold">
          Mini-retos
        </h2>
        {module.challenges.map((challenge) => (
          <MiniChallenge
            key={challenge.id}
            challenge={challenge}
            solved={Boolean(progress.challenges[challenge.id])}
            onSolved={() => markChallenge(module.id, challenge.id)}
          />
        ))}
      </section>

      <Checklist moduleId={module.id} items={module.checklist} />

      <nav className="flex items-center justify-between gap-3 border-t border-line pt-4 text-sm">
        {adjacent.prev ? (
          <Link to={`/modulo/${adjacent.prev.slug}`} className="text-muted hover:text-gold">
            ← M{adjacent.prev.number} {adjacent.prev.shortTitle}
          </Link>
        ) : (
          <span />
        )}
        {adjacent.next ? (
          <Link to={`/modulo/${adjacent.next.slug}`} className="text-gold">
            M{adjacent.next.number} {adjacent.next.shortTitle} →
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
