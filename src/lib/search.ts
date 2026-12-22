import type { SearchHit } from '../types/curriculum'

function normalize(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .trim()
}

export function searchCurriculum(query: string, index: SearchHit[]): SearchHit[] {
  const q = normalize(query)
  if (!q) {
    return index.slice(0, 12)
  }

  const tokens = q.split(/\s+/).filter(Boolean)

  return index
    .map((hit) => {
      const haystack = normalize(
        [hit.title, hit.subtitle, hit.kind, ...hit.keywords].join(' '),
      )
      const title = normalize(hit.title)
      let score = 0

      for (const token of tokens) {
        if (title === token) score += 12
        else if (title.startsWith(token)) score += 8
        else if (title.includes(token)) score += 5
        else if (haystack.includes(token)) score += 2
        else return { hit, score: 0 }
      }

      if (hit.kind === 'directive') score += 1
      return { hit, score }
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.hit.title.localeCompare(b.hit.title))
    .map((entry) => entry.hit)
}
