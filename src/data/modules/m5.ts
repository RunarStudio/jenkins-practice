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
      'Webhook + pollSCM + “Build Now” a la vez: builds duplicados y checks de PR que se pisan.',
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
        'Un solo trigger: webhook del SCM. Quita `pollSCM` si el webhook es fiable.',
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
        { id: 'a', label: 'Si el job es Multibranch + Branch Source con discovery de PRs, y si llegó el webhook', correct: true },
        { id: 'b', label: 'Si el controller tiene más RAM', correct: false },
        { id: 'c', label: 'Si `agent any` está comentado', correct: false },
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
        { id: 'a', label: "`when { branch 'main' }`", correct: true },
        { id: 'b', label: '`when { changeRequest() }`', correct: false },
        { id: 'c', label: '`options { skipStagesAfterUnstable() }`', correct: false },
      ],
      explanation:
        '`branch \'main\'` limita el deploy a la rama de integración. `changeRequest()` haría exactamente lo contrario: solo PRs.',
    },
    {
      id: 'm5-c3',
      kind: 'decision',
      title: 'Triggers',
      prompt: 'Ves 2 builds por cada push. Hay webhook y `pollSCM(\'H/2 * * * *\')`. ¿Qué haces?',
      choices: [
        { id: 'a', label: 'Dejar ambos: redundancia = fiabilidad', correct: false },
        { id: 'b', label: 'Quitar pollSCM y quedarte con el webhook', correct: true },
        { id: 'c', label: 'Añadir un tercer trigger cron por si acaso', correct: false },
      ],
      explanation:
        'Dos triggers = dos builds. El webhook es el camino rápido; el poll solo tiene sentido si no puedes recibir eventos del SCM.',
    },
  ],
  checklist: [
    { id: 'm5-k1', label: 'Sé cuándo un repo necesita Multibranch' },
    { id: 'm5-k2', label: 'Uso `changeRequest()` y `branch` con intención' },
    { id: 'm5-k3', label: 'Dejo un solo trigger para no duplicar builds' },
  ],
}
