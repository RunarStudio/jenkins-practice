import { useState } from 'react'
import { shuffle } from '../lib/shuffle'
import type { Challenge } from '../types/curriculum'
import { CodeBlock } from './CodeBlock'
import { InlineCode } from './InlineCode'

type MiniChallengeProps = {
  challenge: Challenge
  solved: boolean
  onSolved: () => void
}

export function MiniChallenge({
  challenge,
  solved,
  onSolved,
}: MiniChallengeProps) {
  const [picked, setPicked] = useState<string | null>(null)
  const [choices] = useState(() => shuffle(challenge.choices))
  const choice = choices.find((item) => item.id === picked)

  return (
    <article className="rounded-xl border border-line bg-panel p-4">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold">{challenge.title}</h3>
        <span className="text-[10px] uppercase tracking-wide text-muted">
          {challenge.kind === 'fix' ? 'Arregla el Jenkinsfile' : 'Decisión DevOps'}
          {solved ? ' · hecho' : ''}
        </span>
      </div>
      <p className="mb-3 text-sm leading-6">
        <InlineCode text={challenge.prompt} />
      </p>
      {challenge.brokenJenkinsfile ? (
        <div className="mb-3">
          <CodeBlock code={challenge.brokenJenkinsfile} />
        </div>
      ) : null}
      <div className="space-y-2">
        {choices.map((item) => {
          let styles = 'border-line hover:border-gold/50'
          if (picked === item.id) {
            styles = item.correct
              ? 'border-ok bg-ok/10'
              : 'border-accent bg-accent/10'
          }
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setPicked(item.id)
                if (item.correct) onSolved()
              }}
              className={`block w-full break-words rounded-lg border px-3 py-2 text-left text-sm ${styles}`}
            >
              <InlineCode text={item.label} />
            </button>
          )
        })}
      </div>
      {choice ? (
        <p
          role="status"
          className={`mt-3 text-sm leading-6 ${choice.correct ? 'text-ok' : 'text-accent'}`}
        >
          {choice.correct ? 'Correcto. ' : 'Aún no. '}
          <InlineCode text={choice.correct ? challenge.explanation : choice.hint} />
          {choice.correct ? '' : ' Prueba otra.'}
        </p>
      ) : null}
    </article>
  )
}
