import { describe, expect, it } from 'vitest'
import type { PlaygroundToggles, StackId } from '../types/curriculum'
import {
  DEFAULT_TOGGLES,
  PLAYGROUND_TOGGLES,
  buildJenkinsfile,
} from './jenkinsfileBuilder'

const STACK_IDS: StackId[] = ['generic', 'node', 'python', 'maven', 'docker']
const EVERY_COMBINATION = STACK_IDS.flatMap((stack) =>
  Array.from({ length: 2 ** PLAYGROUND_TOGGLES.length }, (_, mask) => ({
    stack,
    toggles: Object.fromEntries(
      PLAYGROUND_TOGGLES.map((toggle, bit) => [toggle.id, Boolean(mask & (1 << bit))]),
    ) as PlaygroundToggles,
  })),
)

describe('buildJenkinsfile', () => {
  it('emits a Declarative skeleton with docker agent by default', () => {
    const built = buildJenkinsfile({
      toggles: DEFAULT_TOGGLES,
      stack: 'node',
    })
    expect(built.source).toContain('pipeline {')
    expect(built.source).toContain("image 'node:24-alpine'")
    expect(built.source).toContain("timeout(time: 20, unit: 'MINUTES')")
    expect(built.source).toContain('logRotator')
    expect(built.source).toContain('cleanWs()')
    expect(built.source).toContain("sh 'npm ci'")
  })

  it('adds withCredentials, parallel and when when toggled on', () => {
    const built = buildJenkinsfile({
      toggles: {
        ...DEFAULT_TOGGLES,
        withCredentials: true,
        parallel: true,
        when: true,
      },
      stack: 'maven',
    })
    expect(built.source).toContain('withCredentials')
    expect(built.source).toContain('parallel {')
    expect(built.source).toContain("when { branch 'main' }")
    expect(built.source).toContain('mvn -B test')
  })

  it('falls back to a labeled agent when Docker is off', () => {
    const built = buildJenkinsfile({
      toggles: { ...DEFAULT_TOGGLES, dockerAgent: false, cleanWs: false },
      stack: 'generic',
    })
    expect(built.source).toContain("agent { label 'linux' }")
    expect(built.source).not.toContain('cleanWs()')
  })

  it('attaches notes to annotated lines', () => {
    const built = buildJenkinsfile({
      toggles: DEFAULT_TOGGLES,
      stack: 'python',
    })
    expect(built.lines.some((line) => Boolean(line.note))).toBe(true)
    expect(built.source.split('\n')).toHaveLength(built.lines.length)
  })

  it('never nests single quotes inside a single-quoted sh, in any of the 640 combinations', () => {
    expect(EVERY_COMBINATION).toHaveLength(640)
    for (const options of EVERY_COMBINATION) {
      for (const { text } of buildJenkinsfile(options).lines) {
        if (!/\bsh '(?!'')/.test(text)) continue
        expect(text).toMatch(/\bsh '[^']+'( \})?$/)
      }
    }
  })

  it('uses the injected secret in every stack', () => {
    for (const stack of STACK_IDS) {
      const { source } = buildJenkinsfile({
        stack,
        toggles: { ...DEFAULT_TOGGLES, withCredentials: true },
      })
      const variable = /variable: '(\w+)'/.exec(source)?.[1] ?? ''
      const uses = stack === 'python' ? 'twine upload' : `\\$\\{?${variable}`
      expect(source.split('withCredentials(')[1]).toMatch(new RegExp(uses))
    }
  })

  it('publishes JUnit reports for the stacks that write them', () => {
    for (const parallel of [false, true]) {
      const toggles = { ...DEFAULT_TOGGLES, parallel }
      expect(buildJenkinsfile({ stack: 'maven', toggles }).source).toContain(
        "always { junit 'target/surefire-reports/*.xml' }",
      )
      expect(buildJenkinsfile({ stack: 'python', toggles }).source).toContain(
        "always { junit 'test-reports/results.xml' }",
      )
    }
  })

  it('builds Docker images on a labeled agent, never inside a container', () => {
    const { source } = buildJenkinsfile({ stack: 'docker', toggles: DEFAULT_TOGGLES })
    expect(source).toContain("agent { label 'linux && docker' }")
    expect(source).not.toContain('docker.sock')
  })
})
