import type { CurriculumModule } from '../../types/curriculum'
import { ALL_TOGGLES, toggles } from './helpers'

export const m7: CurriculumModule = {
  id: 'm7',
  number: 7,
  slug: 'recetas-por-stack',
  title: 'Recetas de tutoriales oficiales por stack',
  shortTitle: 'Recetas por stack',
  minutes: 10,
  tags: ['npm', 'Python', 'Maven', 'Docker', 'Jenkinsfile'],
  summary: {
    solves:
      'Traduce los tutoriales oficiales (Node, Python, Maven) a Jenkinsfiles DevOps listos para copiar.',
    when:
      'Al arrancar un repo nuevo o al migrar un stack concreto. Cambia la receta, no reinventes stages.',
    typicalError:
      'Copiar el tutorial con `agent any` y sin `post { always { junit } }`: el primer rojo no deja reporte.',
  },
  blocks: [
    {
      id: 'node',
      title: 'Node.js / npm',
      bullets: [
        'Tutorial oficial: install → test → deliver.',
        'DevOps: `npm ci` (lockfile), Docker agent `node:24-alpine`, cache de `.npm`.',
        'Evita `npm install` en CI: muta el lockfile y no es reproducible.',
      ],
      code: `stage('Build') { steps { sh 'npm ci' } }
stage('Test')  { steps { sh 'npm test -- --watchAll=false' } }`,
    },
    {
      id: 'python',
      title: 'Python',
      bullets: [
        'Tutorial: `py_compile` + `stash` → pytest + `junit` → PyInstaller + `archiveArtifacts`.',
        'DevOps: imagen `python:3.12`, venv o pip cache, `ruff` en paralelo.',
        '`stash` mueve bytecode entre stages; no sustituye un cache de wheels.',
      ],
    },
    {
      id: 'maven',
      title: 'Java / Maven',
      bullets: [
        'Tutorial: `mvn -B -DskipTests clean package` → `mvn test` + `junit` → deliver.',
        '`-B` es batch mode: logs limpios, sin ANSI raro.',
        '`skipStagesAfterUnstable()` evita deliver si tests quedan unstable.',
      ],
    },
    {
      id: 'docker',
      title: 'Docker build & push',
      bullets: [
        'Build en agent con Docker; push con `withCredentials`.',
        'Taggea con `BUILD_NUMBER` o git SHA, nunca solo `latest`.',
        'El socket Docker es privilegio: agents dedicados, no el controller.',
      ],
    },
  ],
  playground: {
    stack: 'node',
    defaultToggles: toggles({
      dockerAgent: true,
      timeout: true,
      logRotator: true,
      cleanWs: true,
    }),
    availableToggles: ALL_TOGGLES,
    allowStackSwitch: true,
  },
  challenges: [
    {
      id: 'm7-c1',
      kind: 'decision',
      title: 'Decisión DevOps',
      prompt: 'En CI Node, ¿qué comando instala deps de forma reproducible?',
      choices: [
        {
          id: 'a',
          label: '`npm install`',
          correct: false,
          hint: 'Puede cambiar el lockfile: dos builds del mismo commit pueden instalar cosas distintas.',
        },
        {
          id: 'b',
          label: '`npm ci`',
          correct: true,
        },
        {
          id: 'c',
          label: '`npm update`',
          correct: false,
          hint: 'Sube versiones a propósito: lo contrario de reproducible.',
        },
      ],
      explanation:
        '`npm ci` exige lockfile y borra `node_modules` antes. `npm install` puede reescribir el lock y hacer el build irrepetible.',
    },
    {
      id: 'm7-c2',
      kind: 'fix',
      title: 'Arregla el Jenkinsfile',
      prompt: 'Maven corre tests pero el reporte no aparece si fallan. ¿Qué falta?',
      brokenJenkinsfile: `stage('Test') {
    steps { sh 'mvn -B test' }
}`,
      choices: [
        {
          id: 'a',
          label: "`post { always { junit 'target/surefire-reports/*.xml' } }`",
          correct: true,
        },
        {
          id: 'b',
          label: '`options { timestamps() }`',
          correct: false,
          hint: 'Añade la hora a cada línea del log; no publica resultados.',
        },
        {
          id: 'c',
          label: 'Quitar `-B` para ver colores',
          correct: false,
          hint: '`-B` limpia el log; el informe se publica con otro step.',
        },
      ],
      explanation:
        'El tutorial Maven pone `junit` en `post { always }` precisamente para archivar resultados cuando el stage falla.',
    },
    {
      id: 'm7-c3',
      kind: 'decision',
      title: 'Docker tags',
      prompt: 'Publicas la imagen solo como `app:latest`. ¿Cuál es el problema operativo?',
      choices: [
        {
          id: 'a',
          label: 'Ninguno: `latest` siempre es el último build que pasó los tests',
          correct: false,
          hint: '`latest` es solo un nombre: apunta a lo último que alguien subió.',
        },
        {
          id: 'b',
          label: 'No sabes qué build está en prod ni puedes volver atrás',
          correct: true,
        },
        {
          id: 'c',
          label: 'Un registry privado rechaza el tag `latest` y el push falla',
          correct: false,
          hint: 'Sí lo admite: funciona, y por eso engaña.',
        },
      ],
      explanation:
        'Tag inmutable (`git SHA` o `BUILD_NUMBER`) hace trazable el deploy. `latest` se pisa y borra la historia.',
    },
  ],
  checklist: [
    { id: 'm7-k1', label: 'Tengo una receta base para Node, Python y Maven' },
    { id: 'm7-k2', label: 'Archivo JUnit en `post { always }`' },
    { id: 'm7-k3', label: 'Push de Docker con tag inmutable y credencial' },
  ],
}
