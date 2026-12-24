import { highlightJenkinsfile } from '../lib/highlight'

type CodeBlockProps = {
  code: string
  onLineClick?: (lineNumber: number) => void
  activeLine?: number | null
  markedLines?: number[]
}

export function CodeBlock({ code, onLineClick, activeLine, markedLines }: CodeBlockProps) {
  const lines = code.split('\n')
  return (
    <pre className="max-w-full overflow-x-auto rounded-xl border border-line bg-[#0a0e13] p-0 font-mono text-[13px] leading-6">
      <code>
        {lines.map((line, index) => {
          const lineNumber = index + 1
          const active = activeLine === lineNumber
          const content = (
            <>
              <span className="w-6 shrink-0 select-none text-right text-muted/70">
                {lineNumber}
              </span>
              <span className="whitespace-pre">
                {highlightJenkinsfile(line).map((token, tokenIndex) => (
                  <span key={tokenIndex} className={token.className}>
                    {token.text}
                  </span>
                ))}
              </span>
            </>
          )
          return onLineClick ? (
            <button
              key={lineNumber}
              type="button"
              onClick={() => onLineClick(lineNumber)}
              className={`flex w-full cursor-pointer items-start gap-3 px-3 text-left ${
                active ? 'bg-gold/10' : 'hover:bg-white/5'
              }`}
            >
              {content}
            </button>
          ) : (
            <span
              key={lineNumber}
              className={`flex w-max min-w-full items-start gap-3 px-3 ${
                markedLines?.includes(lineNumber) ? 'bg-ok/15' : ''
              }`}
            >
              {content}
            </span>
          )
        })}
      </code>
    </pre>
  )
}
