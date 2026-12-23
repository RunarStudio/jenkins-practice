import {
  useCallback,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { MODULES } from '../data/modules'
import {
  emptyProgress,
  getModuleProgress,
  loadProgress,
  moduleCompletionRatio,
  overallProgressRatio,
  saveProgress,
  type ModuleProgress,
  type ProgressState,
} from '../lib/progress'
import type { ModuleId } from '../types/curriculum'
import { ProgressContext, type ProgressContextValue } from './progress-context'

function updateModule(
  state: ProgressState,
  id: ModuleId,
  updater: (current: ModuleProgress) => ModuleProgress,
): ProgressState {
  const current = getModuleProgress(state, id)
  return {
    ...state,
    modules: {
      ...state.modules,
      [id]: updater(current),
    },
  }
}

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ProgressState>(() => loadProgress())

  const commit = useCallback((updater: (prev: ProgressState) => ProgressState) => {
    setState((prev) => {
      const next = updater(prev)
      saveProgress(next)
      return next
    })
  }, [])

  const markSummarySeen = useCallback(
    (id: ModuleId) => {
      commit((prev) =>
        updateModule(prev, id, (current) =>
          current.summarySeen ? current : { ...current, summarySeen: true },
        ),
      )
    },
    [commit],
  )

  const markPlaygroundTried = useCallback(
    (id: ModuleId) => {
      commit((prev) =>
        updateModule(prev, id, (current) =>
          current.playgroundTried
            ? current
            : { ...current, playgroundTried: true },
        ),
      )
    },
    [commit],
  )

  const markChallenge = useCallback(
    (id: ModuleId, challengeId: string) => {
      commit((prev) =>
        updateModule(prev, id, (current) => ({
          ...current,
          challenges: { ...current.challenges, [challengeId]: true },
        })),
      )
    },
    [commit],
  )

  const toggleChecklist = useCallback(
    (id: ModuleId, itemId: string) => {
      commit((prev) =>
        updateModule(prev, id, (current) => ({
          ...current,
          checklist: {
            ...current.checklist,
            [itemId]: !current.checklist[itemId],
          },
        })),
      )
    },
    [commit],
  )

  const markCase = useCallback(
    (caseId: string) => {
      commit((prev) => ({ ...prev, cases: { ...prev.cases, [caseId]: true } }))
    },
    [commit],
  )

  const reset = useCallback(() => {
    commit(emptyProgress)
  }, [commit])

  const value = useMemo<ProgressContextValue>(
    () => ({
      state,
      overall: overallProgressRatio(MODULES, state),
      moduleRatio: (id) => {
        const module = MODULES.find((item) => item.id === id)
        return module ? moduleCompletionRatio(module, state) : 0
      },
      markSummarySeen,
      markPlaygroundTried,
      markChallenge,
      markCase,
      toggleChecklist,
      reset,
    }),
    [
      markCase,
      markChallenge,
      markPlaygroundTried,
      markSummarySeen,
      reset,
      state,
      toggleChecklist,
    ],
  )

  return (
    <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>
  )
}
