import type { CurriculumModule, ModuleId } from '../types/curriculum'

export const PROGRESS_STORAGE_KEY = 'jenkins-practice-progress-v1'

export type ModuleProgress = {
  summarySeen: boolean
  playgroundTried: boolean
  challenges: Record<string, boolean>
  checklist: Record<string, boolean>
}

export type ProgressState = {
  modules: Partial<Record<ModuleId, ModuleProgress>>
  cases: Record<string, boolean>
}

export function emptyModuleProgress(): ModuleProgress {
  return {
    summarySeen: false,
    playgroundTried: false,
    challenges: {},
    checklist: {},
  }
}

export function emptyProgress(): ProgressState {
  return { modules: {}, cases: {} }
}

export function loadProgress(
  storage: Pick<Storage, 'getItem'> | null = typeof localStorage === 'undefined'
    ? null
    : localStorage,
): ProgressState {
  if (!storage) return emptyProgress()
  try {
    const raw = storage.getItem(PROGRESS_STORAGE_KEY)
    if (!raw) return emptyProgress()
    const parsed = JSON.parse(raw) as ProgressState
    if (!parsed || typeof parsed !== 'object' || !parsed.modules) {
      return emptyProgress()
    }
    const modules: ProgressState['modules'] = {}
    for (const [id, saved] of Object.entries(parsed.modules)) {
      modules[id as ModuleId] = {
        summarySeen: saved?.summarySeen === true,
        playgroundTried: saved?.playgroundTried === true,
        challenges: { ...saved?.challenges },
        checklist: { ...saved?.checklist },
      }
    }
    return { modules, cases: { ...parsed.cases } }
  } catch {
    return emptyProgress()
  }
}

export function saveProgress(
  state: ProgressState,
  storage: Pick<Storage, 'setItem'> | null = typeof localStorage === 'undefined'
    ? null
    : localStorage,
): void {
  if (!storage) return
  storage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(state))
}

export function getModuleProgress(
  state: ProgressState,
  moduleId: ModuleId,
): ModuleProgress {
  return state.modules[moduleId] ?? emptyModuleProgress()
}

export function moduleCompletionRatio(
  module: CurriculumModule,
  state: ProgressState,
): number {
  const progress = getModuleProgress(state, module.id)
  const total =
    2 + module.challenges.length + module.checklist.length
  let done = 0
  if (progress.summarySeen) done += 1
  if (progress.playgroundTried) done += 1
  for (const challenge of module.challenges) {
    if (progress.challenges[challenge.id]) done += 1
  }
  for (const item of module.checklist) {
    if (progress.checklist[item.id]) done += 1
  }
  return total === 0 ? 0 : done / total
}

export function overallProgressRatio(
  modules: CurriculumModule[],
  state: ProgressState,
): number {
  if (modules.length === 0) return 0
  const sum = modules.reduce(
    (acc, module) => acc + moduleCompletionRatio(module, state),
    0,
  )
  return sum / modules.length
}
