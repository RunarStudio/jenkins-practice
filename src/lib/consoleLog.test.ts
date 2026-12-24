import { describe, expect, it } from 'vitest'
import { BUILD_CASES } from '../data/cases'
import { logLines, readStages } from './consoleLog'

const summary = (id: string, log: 'brokenLog' | 'fixedLog', shown?: number) => {
  const lines = logLines(BUILD_CASES.find((item) => item.id === id)![log])
  return readStages(lines, shown).map((stage) => `${stage.name}: ${stage.status}`)
}

describe('readStages', () => {
  it('finds no stages when the Jenkinsfile does not compile', () => {
    expect(summary('comillas', 'brokenLog')).toEqual([])
  })

  it('marks the failed stage and the ones skipped after it', () => {
    expect(summary('lockfile', 'brokenLog')).toEqual([
      'Checkout SCM: ok',
      'Install: failed',
      'Test: skipped',
    ])
  })

  it('tells a stage skipped by when from the one that fails later', () => {
    expect(summary('when', 'brokenLog')).toEqual([
      'Checkout SCM: ok',
      'Build: ok',
      'Package: skipped',
      'Deploy: failed',
    ])
  })

  it('follows a run line by line', () => {
    expect(summary('pipe', 'fixedLog', 4)).toEqual([
      'Checkout SCM: running',
      'Build: pending',
      'Archive: pending',
    ])
    expect(summary('pipe', 'fixedLog')).toEqual([
      'Checkout SCM: ok',
      'Build: ok',
      'Archive: ok',
    ])
  })
})
