export type StageStatus = 'pending' | 'running' | 'ok' | 'failed' | 'skipped'

export type StageRun = { name: string; status: StageStatus }

const STAGE = /^\[Pipeline\] \{ \((?:Declarative: )?(.+)\)$/

export function logLines(log: string): string[] {
  return log.trimEnd().split('\n')
}

/** Estado de cada stage cuando solo han salido las primeras `shown` líneas. */
export function readStages(lines: string[], shown = lines.length): StageRun[] {
  const stages: StageRun[] = []
  lines.forEach((line, index) => {
    const name = line.match(STAGE)?.[1]
    if (name) {
      if (index < shown) closeRunning(stages, 'ok')
      stages.push({ name, status: index < shown ? 'running' : 'pending' })
    } else if (index < shown) {
      if (/^Stage ".+" skipped/.test(line)) closeRunning(stages, 'skipped')
      if (line === 'Finished: SUCCESS') closeRunning(stages, 'ok')
      if (line === 'Finished: FAILURE') {
        const failed = stages.findLast((stage) => stage.status !== 'skipped')
        if (failed) failed.status = 'failed'
      }
    }
  })
  // Tras un fallo, Jenkins abre los stages restantes solo para saltarlos.
  const skippedByFailure = lines.findIndex((line) => line.includes('due to earlier failure'))
  if (skippedByFailure >= 0 && skippedByFailure < shown) {
    const failed = stages.findLast((stage) => stage.status !== 'skipped')
    if (failed) failed.status = 'failed'
  }
  return stages
}

function closeRunning(stages: StageRun[], status: StageStatus) {
  const running = stages.find((stage) => stage.status === 'running')
  if (running) running.status = status
}

/** Pista para líneas que aparecen en cualquier log de Jenkins. */
export function genericHint(line: string): string {
  if (line.startsWith('Finished:')) return 'Es el resultado del build, no la causa.'
  if (line.startsWith('ERROR: script returned exit code'))
    return 'Es el resumen: un comando falló, pero no dice cuál ni por qué. Sube por el log.'
  if (line.includes('due to earlier failure'))
    return 'Es una consecuencia: ese stage no corrió porque algo falló antes.'
  if (line.startsWith('[Pipeline]'))
    return 'Es una marca de Jenkins: te dice en qué parte del Pipeline estás.'
  if (line.startsWith('+ ')) return 'Es el comando que se lanzó. Busca qué respondió.'
  if (/^\s+at /.test(line)) return 'Es el stack trace: por dónde pasó el error, no qué lo causó.'
  return 'Esta línea no explica el fallo.'
}
