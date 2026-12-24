import { createContext } from 'react'
import type { ModuleId } from '../types/curriculum'
import type { ProgressState } from '../lib/progress'

export type ProgressContextValue = {
  state: ProgressState
  overall: number
  moduleRatio: (id: ModuleId) => number
  markSummarySeen: (id: ModuleId) => void
  markPlaygroundTried: (id: ModuleId) => void
  markChallenge: (id: ModuleId, challengeId: string) => void
  markCase: (caseId: string) => void
  toggleChecklist: (id: ModuleId, itemId: string) => void
  reset: () => void
}

export const ProgressContext = createContext<ProgressContextValue | null>(null)
