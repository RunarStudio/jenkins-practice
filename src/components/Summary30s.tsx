import type { Summary30s as Summary } from '../types/curriculum'
import { InlineCode } from './InlineCode'

export function Summary30s({ summary }: { summary: Summary }) {
  const cards = [
    { label: 'Qué resuelve', text: summary.solves, tone: 'text-ok' },
    { label: 'Cuándo usarlo', text: summary.when, tone: 'text-info' },
    { label: 'Error típico', text: summary.typicalError, tone: 'text-accent' },
  ]

  return (
    <section aria-labelledby="resumen-30s">
      <h2 id="resumen-30s" className="mb-3 text-sm font-semibold uppercase tracking-wide text-gold">
        Resumen en 30 s
      </h2>
      <div className="grid gap-3 md:grid-cols-3">
        {cards.map((card) => (
          <article
            key={card.label}
            className="rounded-xl border border-line bg-panel p-4"
          >
            <h3 className={`mb-2 text-xs font-semibold uppercase ${card.tone}`}>
              {card.label}
            </h3>
            <p className="break-words text-sm leading-6 text-text/90">
              <InlineCode text={card.text} />
            </p>
          </article>
        ))}
      </div>
    </section>
  )
}
