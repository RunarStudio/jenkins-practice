import type { CurriculumModule, ModuleId } from '../../types/curriculum'
import { m1 } from './m1'
import { m2 } from './m2'
import { m3 } from './m3'
import { m4 } from './m4'
import { m5 } from './m5'
import { m6 } from './m6'
import { m7 } from './m7'
import { m8 } from './m8'
import { m9 } from './m9'

export const MODULES: CurriculumModule[] = [m1, m2, m3, m4, m5, m6, m7, m8, m9]

export function getModuleBySlug(slug: string): CurriculumModule | undefined {
  return MODULES.find((module) => module.slug === slug)
}

export function getModuleById(id: ModuleId): CurriculumModule | undefined {
  return MODULES.find((module) => module.id === id)
}

export function getAdjacentModules(id: ModuleId): {
  prev?: CurriculumModule
  next?: CurriculumModule
} {
  const index = MODULES.findIndex((module) => module.id === id)
  return {
    prev: index > 0 ? MODULES[index - 1] : undefined,
    next: index >= 0 && index < MODULES.length - 1 ? MODULES[index + 1] : undefined,
  }
}
