import { describe, expect, it } from 'vitest'
import { SEARCH_INDEX } from '../data/searchIndex'
import { searchCurriculum } from './search'

describe('searchCurriculum', () => {
  it('returns a short default list when query is empty', () => {
    const hits = searchCurriculum('', SEARCH_INDEX)
    expect(hits.length).toBeGreaterThan(0)
    expect(hits.length).toBeLessThanOrEqual(12)
  })

  it('finds withCredentials by directive name', () => {
    const hits = searchCurriculum('withCredentials', SEARCH_INDEX)
    expect(hits[0]?.title).toBe('withCredentials')
    expect(hits[0]?.href).toContain('credenciales-secretos')
    expect(hits[0]?.href).toContain('focus=withcredentials')
  })

  it('matches modules ignoring accents', () => {
    const hits = searchCurriculum('migracion', SEARCH_INDEX)
    expect(hits.some((hit) => hit.href.includes('mapa-migracion'))).toBe(true)
  })

  it('returns empty for unknown tokens', () => {
    expect(searchCurriculum('zzzz-no-existe', SEARCH_INDEX)).toEqual([])
  })
})
