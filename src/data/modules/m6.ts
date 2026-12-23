import type { CurriculumModule } from '../../types/curriculum'
import { ALL_TOGGLES, toggles } from './helpers'

export const m6: CurriculumModule = {
  id: 'm6',
  number: 6,
  slug: 'shared-libraries',
  title: 'Shared Libraries (vars/ & src/)',
  shortTitle: 'Shared Libraries',
  minutes: 9,
  tags: ['Shared Library', '@Library', 'vars', 'src'],
  summary: {
    solves:
      'Saca el copy-paste de Jenkinsfiles a una librería versionada que muchos repos consumen.',
    when:
      'Cuando 3+ repos repiten el mismo `withCredentials` + Docker + notificaciones.',
    typicalError:
      'Apuntar `@Library(\'platform\')` sin versión: un cambio en `main` de la lib rompe todos los pipelines a la vez.',
  },
  blocks: [
    {
      id: 'layout',
      title: 'vars/ vs src/',
      bullets: [
        '`vars/buildNode.groovy` → step global `buildNode()` en el Jenkinsfile.',
        '`vars/buildNode.txt` documenta el step en Global Variable Reference.',
        '`src/org/example/Ci.groovy` → clases para lógica testeable.',
        '`resources/` sirve ficheros estáticos vía `libraryResource`.',
      ],
      code: `// vars/stdNodePipeline.groovy
def call(Map cfg = [:]) {
    pipeline {
        agent { docker { image cfg.image ?: 'node:24-alpine' } }
        stages {
            stage('Test') { steps { sh 'npm ci && npm test' } }
        }
    }
}`,
    },
    {
      id: 'consume',
      title: 'Consumo y versionado',
      bullets: [
        "`@Library('platform@1.4.2') _` pinnea tag o commit. Evita `@Library('platform') _` en prod.",
        'Folder-level libraries limitan quién puede cargar código Groovy.',
        'Trusted libraries pueden saltarse el sandbox: trata ese repo como infra crítica.',
      ],
    },
    {
      id: 'dry',
      title: 'Salir del copy-paste',
      bullets: [
        'El Jenkinsfile de la app queda en 5–10 líneas: `@Library` + `stdNodePipeline(image: …)`.',
        'Cambia un flag en la lib, no 40 PRs de Jenkinsfile.',
        'Prueba la lib en un repo sandbox antes de mover el tag estable.',
      ],
    },
  ],
  playground: {
    stack: 'generic',
    defaultToggles: toggles({ dockerAgent: true, cleanWs: true }),
    availableToggles: ALL_TOGGLES,
  },
  challenges: [
    {
      id: 'm6-c1',
      kind: 'decision',
      title: 'Decisión DevOps',
      prompt: 'Quieres un step `notifySlack()` usable desde cualquier Jenkinsfile. ¿Dónde vive?',
      choices: [
        {
          id: 'a',
          label: '`vars/notifySlack.groovy` en la Shared Library',
          correct: true,
        },
        {
          id: 'b',
          label: 'Un gist con la función, pegado en cada `Jenkinsfile`',
          correct: false,
          hint: 'Cada copia envejece por su cuenta: es el copy-paste que quieres quitar.',
        },
        {
          id: 'c',
          label: 'Solo en `src/`, sin archivo en `vars/`',
          correct: false,
          hint: '`src/` guarda clases: no aparecen como step global.',
        },
      ],
      explanation:
        'Los steps globales salen de `vars/`. `src/` es para clases; puedes envolver la clase con un `vars/` fino.',
    },
    {
      id: 'm6-c2',
      kind: 'fix',
      title: 'Arregla el consumo',
      prompt: 'Este Jenkinsfile toma la lib sin versión. Elige el consumo sano para producción.',
      brokenJenkinsfile: `@Library('platform') _
stdNodePipeline()`,
      choices: [
        {
          id: 'a',
          label: "`@Library('platform@1.4.2') _`",
          correct: true,
        },
        {
          id: 'b',
          label: "`@Library('platform@main') _` y auto-update cada hora",
          correct: false,
          hint: '`main` se mueve: cada merge de la lib cambia tus builds sin avisar.',
        },
        {
          id: 'c',
          label: 'Copiar la lib dentro de cada repo aplicación',
          correct: false,
          hint: 'Vuelves al copy-paste: un arreglo son 40 PRs.',
        },
      ],
      explanation:
        'Pinnea tag o SHA. `main` convierte cada merge de la lib en un deploy accidental de CI.',
    },
    {
      id: 'm6-c3',
      kind: 'decision',
      title: 'Trusted library',
      prompt: 'Marcas la Shared Library como trusted. ¿Qué implica?',
      choices: [
        {
          id: 'a',
          label: 'Solo cambia el sitio donde se configura en la UI',
          correct: false,
          hint: 'También cambian los permisos con los que corre su código.',
        },
        {
          id: 'b',
          label: 'Su código corre sin sandbox: quien pushea ahí tiene mucho poder',
          correct: true,
        },
        {
          id: 'c',
          label: 'Sus steps dejan de poder usar `withCredentials`, por seguridad',
          correct: false,
          hint: 'Al contrario: gana permisos, no los pierde.',
        },
      ],
      explanation:
        'Trusted = fuera del sandbox Groovy. Protege el SCM de la lib como protegerías el propio controller.',
    },
  ],
  checklist: [
    { id: 'm6-k1', label: 'Distingo `vars/` de `src/`' },
    { id: 'm6-k2', label: 'Pinneo `@Library` a una versión' },
    { id: 'm6-k3', label: 'Sé cuándo extraer una lib (3+ copias del mismo bloque)' },
  ],
}
