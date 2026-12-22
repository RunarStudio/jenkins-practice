import { useState } from 'react'
import type { Challenge } from '../types/curriculum'
import { CodeBlock } from './CodeBlock'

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
  const choice = challenge.choices.find((item) => item.id === picked)
  const answered = picked !== null
  const correct = Boolean(choice?.correct)

  return (
    <article className="rounded-xl border border-line bg-panel p-4">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold">{challenge.title}</h3>
        <span className="text-[10px] uppercase tracking-wide text-muted">
          {challenge.kind === 'fix' ? 'Arregla el Jenkinsfile' : 'Decisión DevOps'}
          {solved ? ' · hecho' : ''}
        </span>
      </div>
      <p className="mb-3 text-sm leading-6">{challenge.prompt}</p>
      {challenge.brokenJenkinsfile ? (
        <div className="mb-3">
          <CodeBlock code={challenge.brokenJenkinsfile} />
        </div>
      ) : null}
      <div className="space-y-2">
        {challenge.choices.map((item) => {
          const selected = picked === item.id
          let styles = 'border-line hover:border-gold/50'
          if (answered && item.correct) styles = 'border-ok bg-ok/10'
          else if (answered && selected && !item.correct) {
            styles = 'border-accent bg-accent/10'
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
              {item.label}
            </button>
          )
        })}
      </div>
      {answered ? (
        <p className={`mt-3 text-sm leading-6 ${correct ? 'text-ok' : 'text-accent'}`}>
          {correct ? 'Correcto. ' : 'Aún no. '}
          {challenge.explanation}
        </p>
      ) : null}
    </article>
  )
}
