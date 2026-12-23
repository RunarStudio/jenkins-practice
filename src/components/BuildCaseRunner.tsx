import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { genericHint, logLines, readStages, type StageRun, type StageStatus } from '../lib/consoleLog'
import { shuffle } from '../lib/shuffle'
import type { BuildCase } from '../types/curriculum'
import { CodeBlock } from './CodeBlock'
import { InlineCode } from './InlineCode'

const LINE_MS = 90

const STATUS: Record<StageStatus, { icon: string; label: string; dot: string; text: string }> = {
  ok: { icon: '✓', label: 'bien', dot: 'border-ok bg-ok text-ink', text: 'text-text' },
  failed: { icon: '✕', label: 'falló', dot: 'border-accent bg-accent text-white', text: 'text-accent' },
  skipped: { icon: '»', label: 'saltado', dot: 'border-muted bg-raised text-muted', text: 'text-muted' },
  running: {
    icon: '',
    label: 'en marcha',
    dot: 'border-info border-t-transparent motion-safe:animate-spin',
    text: 'text-info',
  },
  pending: { icon: '', label: 'pendiente', dot: 'border-line bg-ink', text: 'text-muted' },
}

function StageView({ stages }: { stages: StageRun[] }) {
  if (stages.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-accent/60 px-3 py-4 text-center text-sm text-muted">
        Sin stages: el Pipeline no llegó a arrancar.
      </p>
    )
  }
  return (
    <ol className="flex" aria-label="Stages">
      {stages.map((stage, index) => {
        const status = STATUS[stage.status]
        return (
          <li key={stage.name} className="relative min-w-0 flex-1 text-center">
            {index > 0 ? (
              <span
                aria-hidden
                className={`absolute top-[15px] right-[calc(50%+16px)] left-[calc(-50%+16px)] h-0.5 ${
                  stage.status === 'pending' ? 'bg-line' : 'bg-muted/60'
                }`}
              />
            ) : null}
            <span
              aria-hidden
              className={`mx-auto flex size-8 items-center justify-center rounded-full border-2 text-sm font-bold ${status.dot}`}
            >
              {status.icon}
            </span>
            <span className={`mt-2 block px-0.5 text-[11px] leading-4 md:text-xs ${status.text}`}>
              {stage.name}
            </span>
            <span className="block text-[10px] leading-4 text-muted">{status.label}</span>
          </li>
        )
      })}
    </ol>
  )
}

function changedLines(before: string, after: string): number[] {
  const old = new Set(before.split('\n'))
  return after.split('\n').flatMap((line, index) => (old.has(line) ? [] : [index + 1]))
}

type BuildCaseRunnerProps = {
  buildCase: BuildCase
  onSolved: () => void
}

export function BuildCaseRunner({ buildCase, onSolved }: BuildCaseRunnerProps) {
  const [picked, setPicked] = useState<number | null>(null)
  const [fixId, setFixId] = useState<string | null>(null)
  const [fixes] = useState(() => shuffle(buildCase.fixes))
  const [shown, setShown] = useState(0)
  const topRef = useRef<HTMLDivElement>(null)
  const fixRef = useRef<HTMLElement>(null)

  const isCulprit = (line: string) => buildCase.culprits.includes(line.trim())
  const brokenLines = logLines(buildCase.brokenLog)
  const fixedLines = logLines(buildCase.fixedLog)
  const found = picked !== null && isCulprit(brokenLines[picked])
  const fix = fixes.find((item) => item.id === fixId)
  const fixed = fix?.correct === true
  const done = fixed && shown >= fixedLines.length
  const lines = fixed ? fixedLines : brokenLines
  const stages = fixed ? readStages(fixedLines, shown) : readStages(brokenLines)
  const sameJenkinsfile = buildCase.brokenJenkinsfile === buildCase.fixedJenkinsfile

  useEffect(() => {
    if (fixed) topRef.current?.scrollIntoView?.({ block: 'start' })
  }, [fixed, done])

  useEffect(() => {
    if (!fixed || done) return
    const timer = window.setTimeout(() => setShown((value) => value + 1), LINE_MS)
    return () => window.clearTimeout(timer)
  }, [fixed, done, shown])

  function chooseFix(id: string, correct: boolean) {
    setFixId(id)
    if (!correct) return
    onSolved()
    const animate = window.matchMedia?.('(prefers-reduced-motion: no-preference)').matches
    setShown(animate ? 1 : fixedLines.length)
  }

  function hintFor(line: string) {
    return buildCase.clues.find((clue) => line.includes(clue.match))?.hint ?? genericHint(line)
  }

  const result = !fixed
    ? { text: 'FAILURE', style: 'border-accent bg-accent/15 text-accent' }
    : done
      ? { text: 'SUCCESS', style: 'border-ok bg-ok/15 text-ok' }
      : { text: 'EN MARCHA', style: 'border-info bg-info/15 text-info' }

  return (
    <div className="space-y-5">
      <section
        ref={topRef}
        className="scroll-mt-28 rounded-xl border border-line bg-panel p-4"
        aria-label="Estado del build"
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <p className="min-w-0 truncate font-mono text-sm">{buildCase.job}</p>
          <span
            className={`shrink-0 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold ${result.style}`}
          >
            {result.text}
          </span>
        </div>
        <StageView stages={stages} />
        {done ? (
          <div role="status" className="mt-4 border-t border-line pt-4 text-sm leading-6">
            <p>
              <strong className="text-ok">Build en verde. </strong>
              <InlineCode text={buildCase.explanation} />
            </p>
            <Link to={buildCase.review.href} className="mt-2 inline-block text-gold hover:underline">
              Repasar: {buildCase.review.label} →
            </Link>
          </div>
        ) : null}
      </section>

      <section>
        <h2 className="text-sm font-semibold uppercase tracking-wide text-gold">
          {fixed ? 'Consola del nuevo build' : '1. Toca la línea culpable'}
        </h2>
        {fixed ? null : (
          <p className="mb-3 text-sm text-muted">Busca la que explica por qué falló.</p>
        )}
        <div className="mt-2 overflow-hidden rounded-xl border border-line bg-[#0a0e13] py-2 font-mono text-[12px] leading-5 md:text-[13px]">
          {lines.map((line, index) => {
            const tone = line.startsWith('[Pipeline]') || line === '[…]' ? 'text-muted' : ''
            const text = 'block w-full whitespace-pre-wrap break-words px-3 py-0.5 text-left'
            if (fixed || found || !line || line === '[…]') {
              const marked = !fixed && found && isCulprit(line)
              return (
                <div key={index} className={fixed && index >= shown ? 'invisible' : ''}>
                  <span className={`${text} ${tone} ${marked ? 'bg-gold/15 text-gold' : ''}`}>
                    {line || '\u00a0'}
                  </span>
                  {!fixed && found && picked === index ? (
                    <div role="status" className="mx-3 my-1 rounded-lg border border-ok bg-ok/10 px-3 py-2 font-sans text-sm leading-6">
                      <strong className="text-ok">Esa es. </strong>
                      <InlineCode text={buildCase.found} />{' '}
                      <button
                        type="button"
                        className="text-gold underline"
                        onClick={() =>
                          fixRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'start' })
                        }
                      >
                        Elegir el arreglo ↓
                      </button>
                    </div>
                  ) : null}
                </div>
              )
            }
            return (
              <div key={index}>
                <button
                  type="button"
                  onClick={() => setPicked(index)}
                  className={`${text} cursor-pointer ${tone} ${
                    picked === index ? 'bg-accent/15' : 'hover:bg-white/5'
                  }`}
                >
                  {line}
                </button>
                {picked === index ? (
                  <p role="status" className="mx-3 my-1 rounded-lg border border-accent bg-accent/10 px-3 py-2 font-sans text-sm leading-6">
                    <strong className="text-accent">Aún no. </strong>
                    <InlineCode text={hintFor(line)} />
                  </p>
                ) : null}
              </div>
            )
          })}
        </div>
        <p className="mt-2 text-xs text-muted">
          Log real de Jenkins 2.580.3, recortado. <code className="font-mono">[…]</code> marca un corte
          largo.
        </p>
      </section>

      {found ? (
        <section ref={fixRef} className="scroll-mt-28 space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-gold">
            {fixed ? 'Jenkinsfile' : '2. Elige el arreglo'}
          </h2>
          {fixed && sameJenkinsfile ? (
            <p className="text-sm text-muted">No cambia: el arreglo estaba fuera.</p>
          ) : null}
          <CodeBlock
            code={fixed ? buildCase.fixedJenkinsfile : buildCase.brokenJenkinsfile}
            markedLines={
              fixed ? changedLines(buildCase.brokenJenkinsfile, buildCase.fixedJenkinsfile) : []
            }
          />
          {fixed ? null : (
            <>
              <p className="text-sm leading-6">
                <InlineCode text={buildCase.fixPrompt} />
              </p>
              {fixes.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => chooseFix(item.id, item.correct)}
                  className={`block w-full break-words rounded-lg border px-3 py-2 text-left text-sm leading-6 ${
                    fixId === item.id
                      ? 'border-accent bg-accent/10'
                      : 'border-line bg-panel hover:border-gold/50'
                  }`}
                >
                  <InlineCode text={item.label} />
                </button>
              ))}
              {fix && !fix.correct ? (
                <p role="status" className="text-sm leading-6 text-accent">
                  Aún no. <InlineCode text={fix.hint} /> Prueba otro.
                </p>
              ) : null}
            </>
          )}
        </section>
      ) : null}
    </div>
  )
}
