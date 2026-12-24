import type { CurriculumModule } from '../../types/curriculum'
import { ALL_TOGGLES, toggles } from './helpers'

export const m5: CurriculumModule = {
  id: 'm5',
  number: 5,
  slug: 'multibranch-prs-webhooks',
  title: 'Multibranch Pipelines, PRs y Webhooks',
  shortTitle: 'Multibranch & PRs',
  minutes: 8,
  tags: ['Multibranch', 'changeRequest', 'webhook', 'BRANCH_NAME'],
  summary: {
    solves:
      'Jenkins descubre ramas y PRs solo, con un `Jenkinsfile` por rama, sin crear jobs a mano.',
    when:
      'Cualquier repo con flujo de PRs. Un job Pipeline clásico se queda corto en cuanto hay más de una rama viva.',
    typicalError:
      'Descubrir la rama y también su PR: cada push lanza dos builds del mismo cambio y dos checks en el PR.',
  },
  blocks: [
    {
      id: 'discovery',
      title: 'Auto-discovery',
      bullets: [
        'Multibranch escanea el SCM y crea un job hijo por rama con `Jenkinsfile`.',
        'Sin `Jenkinsfile` en la rama, no hay job. Eso es feature, no bug.',
        'Organization Folder escala lo mismo a toda una org de GitHub/GitLab/Bitbucket.',
        'Activa re-index periódico: el scan inicial no ve ramas futuras por sí solo.',
      ],
    },
    {
      id: 'prs',
      title: 'PRs y changeRequest()',
      bullets: [
        'Plugins Branch Source exponen `CHANGE_ID`, `CHANGE_TARGET`, `BRANCH_NAME`.',
        '`when { changeRequest() }` corre stages solo en PRs (status checks).',
        '`when { branch \'main\' }` reserva deploys a la rama de integración.',
        'Filtra ramas (`Discover branches` / regex) para no construir `tmp/*`.',
      ],
      code: `stage('Integration') {
    when { changeRequest() }
    steps { sh 'npm run test:e2e' }
}
stage('Release') {
    when { branch 'main' }
    steps { sh './scripts/release.sh' }
}`,
    },
    {
      id: 'dupes',
      title: 'Evitar builds duplicados',
      bullets: [
        'La rama y su PR son dos jobs. En `Discover branches` elige “Exclude branches that are also filed as PRs”.',
        'Con un webhook fiable, `pollSCM` sobra: no repite un commit ya construido, pero consulta el SCM para nada.',
        '`disableConcurrentBuilds()` en ramas de release; en PRs a veces quieres abortar el anterior.',
        'No mezcles un job freestyle “espejo” apuntando al mismo repo.',
      ],
    },
  ],
  playground: {
    stack: 'node',
    defaultToggles: toggles({ when: true, timeout: true, cleanWs: true }),
    availableToggles: ALL_TOGGLES,
  },
  challenges: [
    {
      id: 'm5-c1',
      kind: 'decision',
      title: 'Decisión DevOps',
      prompt: 'Abres un PR y Jenkins no lanza nada. La rama tiene Jenkinsfile. ¿Qué miras primero?',
      choices: [
        {
          id: 'a',
          label: 'Que el Multibranch descubra PRs y que haya llegado el webhook',
          correct: true,
        },
        {
          id: 'b',
          label: 'Que el controller tenga RAM libre para lanzar un build más',
          correct: false,
          hint: 'Sin recursos verías el build en cola o caído, no la ausencia de build.',
        },
        {
          id: 'c',
          label: 'Que el `Jenkinsfile` de la rama no esté usando `agent any` en la raíz',
          correct: false,
          hint: '`agent any` elige nodo; no influye en que se descubra el PR.',
        },
      ],
      explanation:
        'Un Pipeline job clásico no descubre PRs. Hace falta Multibranch, el plugin Branch Source y un webhook (o scan) que indexe el change request.',
    },
    {
      id: 'm5-c2',
      kind: 'fix',
      title: 'Arregla el Jenkinsfile',
      prompt: 'El deploy corre también en PRs. Elige el parche.',
      brokenJenkinsfile: `stage('Deploy') {
    steps { sh './deploy.sh' }
}`,
      choices: [
        {
          id: 'a',
          label: "`when { branch 'main' }`",
          correct: true,
        },
        {
          id: 'b',
          label: '`when { changeRequest() }`',
          correct: false,
          hint: 'Eso es justo lo contrario: solo desplegaría en PRs.',
        },
        {
          id: 'c',
          label: '`options { skipStagesAfterUnstable() }`',
          correct: false,
          hint: 'Mira si el build quedó unstable, no de qué rama viene.',
        },
      ],
      explanation:
        '`branch \'main\'` limita el deploy a la rama de integración. `changeRequest()` haría exactamente lo contrario: solo PRs.',
    },
    {
      id: 'm5-c3',
      kind: 'decision',
      title: 'Builds dobles',
      prompt: 'Tu rama tiene un PR abierto y cada push lanza 2 builds: `feature/login` y `PR-12`. ¿Qué haces?',
      choices: [
        {
          id: 'a',
          label: 'Quitar el webhook y dejar solo el scan periódico del Multibranch',
          correct: false,
          hint: 'El scan también encuentra la rama y su PR: seguirías con dos builds, y más tarde.',
        },
        {
          id: 'b',
          label: 'En Discover branches, excluir las ramas que ya tienen PR',
          correct: true,
        },
        {
          id: 'c',
          label: 'Añadir `disableConcurrentBuilds()` al `Jenkinsfile`',
          correct: false,
          hint: 'Actúa dentro de cada job, y la rama y su PR son dos jobs distintos.',
        },
      ],
      explanation:
        'Multibranch descubre la rama y el PR por separado, y cada uno tiene su job. En GitHub Branch Source la opción es “Exclude branches that are also filed as PRs”.',
    },
  ],
  checklist: [
    { id: 'm5-k1', label: 'Sé cuándo un repo necesita Multibranch' },
    { id: 'm5-k2', label: 'Uso `changeRequest()` y `branch` con intención' },
    { id: 'm5-k3', label: 'Evito que una rama y su PR se construyan dos veces' },
  ],
}
