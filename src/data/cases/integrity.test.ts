import { describe, expect, it } from 'vitest'
import { logLines } from '../../lib/consoleLog'
import { getModuleBySlug } from '../modules'
import { BUILD_CASES } from './index'

describe('build cases integrity', () => {
  it.each(BUILD_CASES)('$id matches its real logs', (item) => {
    const broken = logLines(item.brokenLog)
    expect(broken.at(-1)).toBe('Finished: FAILURE')
    expect(logLines(item.fixedLog).at(-1)).toBe('Finished: SUCCESS')
    for (const culprit of item.culprits) {
      expect(broken.map((line) => line.trim())).toContain(culprit)
    }
    for (const clue of item.clues) {
      expect(broken.some((line) => line.includes(clue.match))).toBe(true)
    }
  })

  it.each(BUILD_CASES)('$id has one right fix and a review link that exists', (item) => {
    expect(item.fixes.filter((fix) => fix.correct)).toHaveLength(1)
    const [path, focus] = item.review.href.replace('/modulo/', '').split('?focus=')
    const module = getModuleBySlug(path)
    expect(module).toBeDefined()
    expect([...module!.blocks.map((block) => block.id), 'mapa-migracion']).toContain(focus)
  })
})
