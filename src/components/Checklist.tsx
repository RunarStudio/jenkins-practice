import type { ChecklistItem, ModuleId } from '../types/curriculum'
import { getModuleProgress } from '../lib/progress'
import { useProgress } from '../context/useProgress'
import { InlineCode } from './InlineCode'

type ChecklistProps = {
  moduleId: ModuleId
  items: ChecklistItem[]
}

export function Checklist({ moduleId, items }: ChecklistProps) {
  const { state, toggleChecklist } = useProgress()
  const progress = getModuleProgress(state, moduleId)

  return (
    <section aria-labelledby="checklist">
      <h2 id="checklist" className="mb-3 text-sm font-semibold uppercase tracking-wide text-gold">
        Checklist del módulo
      </h2>
      <ul className="space-y-2">
        {items.map((item) => {
          const checked = Boolean(progress.checklist[item.id])
          return (
            <li key={item.id}>
              <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-line bg-panel px-3 py-2 text-sm">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleChecklist(moduleId, item.id)}
                  className="mt-1"
                />
                <span className={checked ? 'text-muted line-through' : ''}>
                  <InlineCode text={item.label} />
                </span>
              </label>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
