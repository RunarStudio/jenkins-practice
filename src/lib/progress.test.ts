import { describe, expect, it } from 'vitest'
import { MODULES } from '../data/modules'
import {
  emptyProgress,
  moduleCompletionRatio,
  overallProgressRatio,
} from './progress'

describe('progress', () => {
  it('starts at zero and grows when summary and playground are marked', () => {
    const module = MODULES[0]
    const empty = emptyProgress()
    expect(moduleCompletionRatio(module, empty)).toBe(0)

    const next = {
      modules: {
        m1: {
          summarySeen: true,
          playgroundTried: true,
          challenges: {},
          checklist: {},
        },
      },
    }
    expect(moduleCompletionRatio(module, next)).toBeGreaterThan(0)
    expect(overallProgressRatio(MODULES, next)).toBeGreaterThan(0)
  })
})
