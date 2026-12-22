import type { CurriculumModule } from '../../types/curriculum'
import { ALL_TOGGLES, toggles } from './helpers'

export const m3: CurriculumModule = {
  id: 'm3',
  number: 3,
  slug: 'velocidad-parallel-matrix',
  title: 'Velocidad: parallel, matrix, caching y concurrencia',
  shortTitle: 'Velocidad & parallel',
  minutes: 9,
  tags: ['parallel', 'matrix', 'failFast', 'timeout', 'stash', 'disableConcurrentBuilds'],
  summary: {
    solves:
      'Baja el wall-clock del Pipeline sin saturar agents ni pisar workspaces.',
    when:
      'Cuando Test+Lint+e2e se serializan, o cuando una matrix OS/versión se vuelve el cuello de botella.',
    typicalError:
      'Paralelizar 12 stages con 2 executors: la cola crece y el “speedup” es negativo.',
  },
  blocks: [
    {
      id: 'parallel',
      title: 'parallel + failFast',
      bullets: [
        '`parallel` vive dentro de un `stage` y lanza stages hijos.',
        '`failFast true` aborta hermanos cuando uno falla: ahorra minutos y executors.',
        'Cada rama paralela necesita su propio workspace/agent si escriben disco.',
      ],
      code: `stage('Checks') {
    failFast true
    parallel {
        stage('Unit') { steps { sh 'npm test' } }
        stage('Lint') { steps { sh 'npm run lint' } }
    }
}`,
    },
    {
      id: 'matrix',
      title: 'matrix para combinaciones',
      bullets: [
        '`matrix { axes { axis { name \'NODE\'; values \'18\', \'20\', \'22\' } } }` genera celdas.',
        '`excludes` quita combinaciones imposibles.',
        'Úsalo para versiones de runtime, no para 40 micro-stages.',
      ],
    },
    {
      id: 'cache-concurrency',
      title: 'Cache, stash y concurrencia',
      bullets: [
        '`stash` / `unstash` pasan artefactos entre stages/agents. No es un cache de dependencias.',
        'Cache real: volumen Docker (`-v $HOME/.m2:/root/.m2`) o directorio persistente del agent.',
        '`disableConcurrentBuilds()` evita dos builds de la misma rama pisándose.',
        '`timeout` por pipeline o por stage: un e2e colgado no debe vivir horas.',
      ],
      note: 'El tutorial Python usa `stash` tras compilar para reutilizar bytecode. Copia esa idea, no el stack.',
    },
  ],
  playground: {
    stack: 'node',
    defaultToggles: toggles({ parallel: true, timeout: true, dockerAgent: true }),
    availableToggles: ALL_TOGGLES,
  },
  challenges: [
    {
      id: 'm3-c1',
      kind: 'decision',
      title: 'Decisión DevOps',
      prompt: 'Unit tarda 4 min y Lint 3 min. Tienes 4 executors libres. ¿Qué ganas más?',
      choices: [
        { id: 'a', label: 'Dejarlos en serie: más simple de leer', correct: false },
        { id: 'b', label: '`parallel` + `failFast true`', correct: true },
        { id: 'c', label: 'Subir el `timeout` a 2 horas', correct: false },
      ],
      explanation:
        'En paralelo el wall-clock baja a ~4 min. `failFast` evita gastar el Lint si Unit ya rompió el contrato.',
    },
    {
      id: 'm3-c2',
      kind: 'fix',
      title: 'Arregla el Jenkinsfile',
      prompt: 'Quieres abortar Lint si Unit falla. ¿Qué falta?',
      brokenJenkinsfile: `stage('Checks') {
    parallel {
        stage('Unit') { steps { sh 'npm test' } }
        stage('Lint') { steps { sh 'npm run lint' } }
    }
}`,
      choices: [
        { id: 'a', label: 'Añadir `failFast true` junto a `parallel`', correct: true },
        { id: 'b', label: 'Cambiar `parallel` por `matrix`', correct: false },
        { id: 'c', label: 'Poner `agent none` en el stage Checks', correct: false },
      ],
      explanation:
        '`failFast true` es la opción Declarative para cortar ramas hermanas. Sin ella, Lint sigue aunque Unit ya falló.',
    },
    {
      id: 'm3-c3',
      kind: 'decision',
      title: 'stash no es cache',
      prompt: 'Maven baja el mundo en cada build. ¿Qué cachea de verdad las deps?',
      choices: [
        { id: 'a', label: '`stash` del directorio `~/.m2` al final del job', correct: false },
        { id: 'b', label: 'Volumen o workspace persistente de `.m2` / `.npm` en el agent', correct: true },
        { id: 'c', label: '`archiveArtifacts` de todos los jars de dependencias', correct: false },
      ],
      explanation:
        '`stash` vive dentro de UN build. El cache de dependencias tiene que sobrevivir entre builds: volumen, agent sticky o registry.',
    },
  ],
  checklist: [
    { id: 'm3-k1', label: 'Sé escribir `parallel` con `failFast`' },
    { id: 'm3-k2', label: 'Distingo `stash` de un cache de dependencias' },
    { id: 'm3-k3', label: 'Uso `timeout` y `disableConcurrentBuilds` por defecto' },
  ],
}
