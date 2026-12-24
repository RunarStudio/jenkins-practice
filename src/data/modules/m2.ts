import type { CurriculumModule } from '../../types/curriculum'
import { ALL_TOGGLES, toggles } from './helpers'

export const m2: CurriculumModule = {
  id: 'm2',
  number: 2,
  slug: 'declarative-jenkinsfile',
  title: 'Declarative Jenkinsfile al grano',
  shortTitle: 'Declarative Jenkinsfile',
  minutes: 10,
  tags: ['Jenkinsfile', 'options', 'environment', 'when', 'post', 'script'],
  summary: {
    solves:
      'Te da el esqueleto Declarative que cubre el 90% de pipelines sin caer en Groovy libre.',
    when:
      'Al crear o revisar cualquier `Jenkinsfile` nuevo. Declarative primero; `script {}` solo si no hay otra.',
    typicalError:
      'Meter lógica Groovy en cada stage “porque es más flexible” y perder validación, UI y Replay limpio.',
  },
  blocks: [
    {
      id: 'anatomy',
      title: 'Anatomía mínima',
      bullets: [
        '`pipeline { agent … stages { stage { steps } } }` es el mínimo válido.',
        '`options`, `environment`, `parameters`, `triggers` van al nivel raíz.',
        '`post { always / success / failure }` cierra el ciclo: reportes, notificaciones, limpieza.',
      ],
      code: `pipeline {
    agent { label 'linux' }
    options { timestamps() }
    environment { CI = 'true' }
    stages {
        stage('Test') {
            steps { sh 'npm test' }
        }
    }
    post {
        always { junit 'reports/*.xml' }
    }
}`,
    },
    {
      id: 'directives',
      title: 'Directivas que más usarás',
      bullets: [
        '`options`: `timeout`, `buildDiscarder`, `disableConcurrentBuilds`, `skipStagesAfterUnstable`.',
        '`parameters`: inputs de “Build with Parameters” (`choice`, `booleanParam`, `string`).',
        '`triggers`: `cron`, `pollSCM`. En Multibranch casi siempre gana el webhook.',
        '`when`: `branch`, `changeRequest()`, `expression`, `environment`. Los dos primeros solo funcionan en Multibranch.',
      ],
    },
    {
      id: 'script-escape',
      title: 'Cuándo escapar a script {}',
      bullets: [
        'Úsalo para bucles, maps o APIs que Declarative no expresa.',
        'Mantén `script {}` pequeño: calcula un valor y vuelve a steps declarativos.',
        'Si el `Jenkinsfile` es 80% Groovy, extrae una Shared Library.',
      ],
      note: 'Snippet Generator y Directive Generator viven en la UI del job: úsalos antes de inventar sintaxis.',
    },
  ],
  playground: {
    stack: 'node',
    defaultToggles: toggles({ when: true, timeout: true, logRotator: true }),
    availableToggles: ALL_TOGGLES,
  },
  challenges: [
    {
      id: 'm2-c1',
      kind: 'fix',
      title: 'Arregla el Jenkinsfile',
      prompt: 'Falta una sección obligatoria. ¿Cuál?',
      brokenJenkinsfile: `pipeline {
    stages {
        stage('Build') {
            steps { sh 'npm ci' }
        }
    }
}`,
      choices: [
        {
          id: 'a',
          label: 'Falta `agent` a nivel pipeline o en cada stage',
          correct: true,
        },
        {
          id: 'b',
          label: "Falta `tools { nodejs '24' }` para tener npm en el PATH",
          correct: false,
          hint: '`tools` es opcional: npm puede venir de la imagen o del agent.',
        },
        {
          id: 'c',
          label: 'Falta `triggers { githubPush() }` para que arranque solo',
          correct: false,
          hint: 'Sin `triggers` el job es válido: se lanza a mano o por webhook.',
        },
      ],
      explanation:
        'Declarative exige `agent` (puede ser `none` si cada stage declara el suyo). `tools` y `triggers` son opcionales.',
    },
    {
      id: 'm2-c2',
      kind: 'decision',
      title: 'Decisión DevOps',
      prompt: 'En un job Multibranch quieres publicar el paquete solo en `main`, no en PRs. ¿Qué directiva encaja?',
      choices: [
        {
          id: 'a',
          label: "`when { branch 'main' }`",
          correct: true,
        },
        {
          id: 'b',
          label: "`if (env.BRANCH_NAME == 'main')` fuera de `script {}`",
          correct: false,
          hint: 'Un `if` suelto dentro de `steps` no valida en Declarative.',
        },
        {
          id: 'c',
          label: '`options { skipDefaultCheckout() }`',
          correct: false,
          hint: 'Evita el checkout automático; no salta stages.',
        },
      ],
      explanation:
        '`when` es la forma Declarative de saltar un stage. `branch` necesita un job Multibranch: en uno clásico el stage se salta siempre y el build queda en verde.',
    },
    {
      id: 'm2-c3',
      kind: 'decision',
      title: 'post vs steps',
      prompt: 'Los tests pueden fallar y aun así quieres publicar el reporte JUnit. ¿Dónde va `junit`?',
      choices: [
        {
          id: 'a',
          label: 'Dentro de `steps` del stage Test, justo después del `sh`',
          correct: false,
          hint: 'Si el `sh` falla, los steps que siguen no corren y te quedas sin informe.',
        },
        {
          id: 'b',
          label: "`post { always { junit '…' } }` del stage o del pipeline",
          correct: true,
        },
        {
          id: 'c',
          label: 'Solo en `post { success { … } }`, cuando todo ha ido bien',
          correct: false,
          hint: 'Es al revés: el informe hace falta sobre todo cuando algo falla.',
        },
      ],
      explanation:
        'Si `sh` falla, los steps siguientes del stage no corren. `post { always }` sí se ejecuta. Es el patrón de los tutoriales Maven y Python.',
    },
  ],
  checklist: [
    { id: 'm2-k1', label: 'Puedo recitar el esqueleto Declarative sin mirar' },
    { id: 'm2-k2', label: 'Sé cuándo usar `when` y `post`' },
    { id: 'm2-k3', label: 'Reservo `script {}` para excepciones pequeñas' },
  ],
}
