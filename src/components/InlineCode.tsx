/** Pinta como <code> lo que va entre backticks. */
export function InlineCode({ text }: { text: string }) {
  return text.split(/(`[^`]+`)/).map((part, index) =>
    part.length > 2 && part.startsWith('`') && part.endsWith('`') ? (
      <code
        key={index}
        className="break-words rounded bg-white/10 px-1 py-0.5 font-mono text-[0.9em]"
      >
        {part.slice(1, -1)}
      </code>
    ) : (
      part
    ),
  )
}
