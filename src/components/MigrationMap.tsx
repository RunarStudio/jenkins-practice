import type { MigrationRow } from '../types/curriculum'
import { InlineCode } from './InlineCode'

export function MigrationMap({ rows }: { rows: MigrationRow[] }) {
  return (
    <section aria-labelledby="mapa-migracion" className="space-y-3">
      <h2 id="mapa-migracion" className="text-sm font-semibold uppercase tracking-wide text-gold">
        YAML genérico → Declarative Jenkins
      </h2>
      <div className="space-y-3">
        {rows.map((row) => (
          <article
            key={row.id}
            className="overflow-hidden rounded-xl border border-line bg-panel"
          >
            <header className="border-b border-line px-4 py-2 text-sm font-medium">
              {row.yamlConcept}
            </header>
            <div className="grid md:grid-cols-2">
              <div className="min-w-0 border-b border-line md:border-b-0 md:border-r">
                <p className="px-4 pt-3 text-[10px] font-semibold uppercase tracking-wide text-muted">
                  YAML genérico
                </p>
                <pre className="overflow-x-auto p-4 pt-2 font-mono text-xs leading-5 text-muted">
                  {row.yamlExample}
                </pre>
              </div>
              <div className="min-w-0">
                <p className="px-4 pt-3 text-[10px] font-semibold uppercase tracking-wide text-ok">
                  Jenkins Declarative
                </p>
                <pre className="overflow-x-auto p-4 pt-2 font-mono text-xs leading-5 text-ok">
                  {row.jenkinsPattern}
                </pre>
              </div>
            </div>
            <p className="border-t border-line px-4 py-2 text-xs text-muted">
              <InlineCode text={row.note} />
            </p>
          </article>
        ))}
      </div>
    </section>
  )
}
