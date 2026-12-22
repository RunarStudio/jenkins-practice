import { describe, expect, it } from 'vitest'
import { DEFAULT_TOGGLES, buildJenkinsfile } from './jenkinsfileBuilder'

describe('buildJenkinsfile', () => {
  it('emits a Declarative skeleton with docker agent by default', () => {
    const built = buildJenkinsfile({
      toggles: DEFAULT_TOGGLES,
      stack: 'node',
    })
    expect(built.source).toContain('pipeline {')
    expect(built.source).toContain("image 'node:20-alpine'")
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
})
