import { describe, expect, it } from 'vitest'
import { MODULES } from './index'

describe('module data integrity', () => {
  it('exposes exactly 9 modules with unique ids and slugs', () => {
    expect(MODULES).toHaveLength(9)
    expect(new Set(MODULES.map((module) => module.id)).size).toBe(9)
    expect(new Set(MODULES.map((module) => module.slug)).size).toBe(9)
    expect(MODULES.map((module) => module.number)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9,
    ])
  })

  it('gives every module a 30s summary, playground, 2-3 challenges and checklist', () => {
    for (const module of MODULES) {
      expect(module.summary.solves.length).toBeGreaterThan(20)
      expect(module.summary.when.length).toBeGreaterThan(20)
      expect(module.summary.typicalError.length).toBeGreaterThan(20)
      expect(module.blocks.length).toBeGreaterThanOrEqual(3)
      expect(module.playground.availableToggles.length).toBeGreaterThan(0)
      expect(module.challenges.length).toBeGreaterThanOrEqual(2)
      expect(module.challenges.length).toBeLessThanOrEqual(3)
      expect(module.checklist.length).toBeGreaterThanOrEqual(3)

      for (const challenge of module.challenges) {
        expect(challenge.choices.some((choice) => choice.correct)).toBe(true)
        expect(challenge.explanation.length).toBeGreaterThan(20)
      }
    }
  })

  it('keeps challenge ids unique across the curriculum', () => {
    const ids = MODULES.flatMap((module) =>
      module.challenges.map((challenge) => challenge.id),
    )
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('does not give the answer away by length', () => {
    const challenges = MODULES.flatMap((module) => module.challenges)
    const longest = challenges.filter(({ choices }) => {
      const right = choices.find((choice) => choice.correct)!.label.length
      return choices.every((choice) => choice.correct || choice.label.length < right)
    })
    expect(longest.length).toBeLessThanOrEqual(challenges.length / 2)
  })

  it('includes the migration map only on module 9', () => {
    const m9 = MODULES.find((module) => module.id === 'm9')
    expect(m9?.migration?.length).toBeGreaterThanOrEqual(8)
    expect(
      MODULES.filter((module) => module.id !== 'm9').every(
        (module) => module.migration === undefined,
      ),
    ).toBe(true)
  })
})
