import { useMemo, useState } from 'react'
import {
  PLAYGROUND_TOGGLES,
  buildJenkinsfile,
} from '../lib/jenkinsfileBuilder'
import type {
  PlaygroundConfig,
  PlaygroundToggleId,
  PlaygroundToggles,
  StackId,
} from '../types/curriculum'
import { CodeBlock } from './CodeBlock'

const STACKS: { id: StackId; label: string }[] = [
  { id: 'generic', label: 'Genérico' },
  { id: 'node', label: 'Node.js' },
  { id: 'python', label: 'Python' },
  { id: 'maven', label: 'Maven' },
  { id: 'docker', label: 'Docker' },
]

type JenkinsfilePlaygroundProps = {
  config: PlaygroundConfig
  onTried: () => void
}

export function JenkinsfilePlayground({
  config,
  onTried,
}: JenkinsfilePlaygroundProps) {
  const [toggles, setToggles] = useState<PlaygroundToggles>(config.defaultToggles)
  const [stack, setStack] = useState<StackId>(config.stack)
  const [activeLine, setActiveLine] = useState<number | null>(null)
  const [copied, setCopied] = useState(false)

  const built = useMemo(
    () => buildJenkinsfile({ toggles, stack }),
    [toggles, stack],
  )

  const annotation = (() => {
    if (!activeLine) return 'Pulsa una línea del Jenkinsfile para ver qué hace.'
    for (let index = activeLine - 1; index >= 0; index -= 1) {
      const note = built.lines[index]?.note
      if (note) return note
    }
    return 'Pulsa una línea del Jenkinsfile para ver qué hace.'
  })()

  function flip(id: PlaygroundToggleId) {
    setToggles((current) => ({ ...current, [id]: !current[id] }))
    onTried()
  }

  async function copy() {
    await navigator.clipboard.writeText(built.source)
    setCopied(true)
    onTried()
    window.setTimeout(() => setCopied(false), 1500)
  }

  return (
    <section aria-labelledby="playground" className="space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="playground" className="text-sm font-semibold uppercase tracking-wide text-gold">
            Playground de Jenkinsfile
          </h2>
          <p className="text-sm text-muted">
            Activa opciones DevOps y mira la sintaxis en vivo.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void copy()}
          className="rounded-lg bg-accent px-3 py-2 text-sm font-medium text-white hover:brightness-110"
        >
          {copied ? 'Copiado' : 'Copiar Jenkinsfile'}
        </button>
      </div>

      {config.allowStackSwitch ? (
        <div className="flex flex-wrap gap-2">
          {STACKS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setStack(item.id)
                onTried()
              }}
              className={`rounded-full border px-3 py-1 text-xs ${
                stack === item.id
                  ? 'border-gold bg-gold/15 text-gold'
                  : 'border-line text-muted hover:text-text'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      ) : null}

      <div className="flex flex-wrap gap-2">
        {PLAYGROUND_TOGGLES.filter((toggle) =>
          config.availableToggles.includes(toggle.id),
        ).map((toggle) => {
          const unused = toggle.id === 'dockerAgent' && stack === 'docker'
          const on = toggles[toggle.id] && !unused
          return (
            <button
              key={toggle.id}
              type="button"
              title={toggle.hint}
              aria-pressed={on}
              disabled={unused}
              onClick={() => flip(toggle.id)}
              className={`rounded-full border px-3 py-1.5 text-xs font-medium disabled:cursor-not-allowed disabled:opacity-50 ${
                on
                  ? 'border-ok/60 bg-ok/15 text-ok'
                  : 'border-line bg-raised text-muted'
              }`}
            >
              {toggle.label}
            </button>
          )
        })}
      </div>

      <CodeBlock
        code={built.source}
        activeLine={activeLine}
        onLineClick={(line) => {
          setActiveLine(line)
          onTried()
        }}
      />
      <p className="rounded-lg border border-line bg-panel px-3 py-2 text-sm text-muted">
        {annotation}
      </p>
    </section>
  )
}
