import type { PlaygroundToggleId, PlaygroundToggles } from '../../types/curriculum'
import { DEFAULT_TOGGLES } from '../../lib/jenkinsfileBuilder'

export function toggles(
  overrides: Partial<PlaygroundToggles> = {},
): PlaygroundToggles {
  return { ...DEFAULT_TOGGLES, ...overrides }
}

export const ALL_TOGGLES: PlaygroundToggleId[] = [
  'dockerAgent',
  'timeout',
  'logRotator',
  'withCredentials',
  'parallel',
  'when',
  'cleanWs',
]
