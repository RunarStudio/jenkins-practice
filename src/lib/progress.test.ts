import { describe, expect, it } from 'vitest'
import { MODULES } from '../data/modules'
import {
  emptyProgress,
  loadProgress,
  moduleCompletionRatio,
  overallProgressRatio,
} from './progress'

describe('progress', () => {
  it('starts at zero and grows when summary and playground are marked', () => {
    const module = MODULES[0]
    const empty = emptyProgress()
    expect(moduleCompletionRatio(module, empty)).toBe(0)

    const next = {
      cases: {},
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

  it('fills in the missing fields of a damaged module entry', () => {
    const saved = JSON.stringify({ modules: { m1: { summarySeen: true }, m2: null } })
    const state = loadProgress({ getItem: () => saved })
    expect(state.modules.m1).toEqual({
      summarySeen: true,
      playgroundTried: false,
      challenges: {},
      checklist: {},
    })
    expect(overallProgressRatio(MODULES, state)).toBeGreaterThan(0)
  })

  it('loads progress saved before the cases existed', () => {
    const saved = JSON.stringify({ modules: { m1: { summarySeen: true } } })
    const state = loadProgress({ getItem: () => saved })
    expect(state.cases).toEqual({})
    expect(state.modules.m1?.summarySeen).toBe(true)
  })
})
