import type { CurriculumModule } from '../../types/curriculum'
import { ALL_TOGGLES, toggles } from './helpers'

export const m8: CurriculumModule = {
  id: 'm8',
  number: 8,
  slug: 'debugging-afinado',
  title: 'Debugging y afinado anti-desgaste',
  shortTitle: 'Debug & higiene',
  minutes: 8,
  tags: ['Replay', 'Snippet Generator', 'logRotator', 'cleanWs'],
  summary: {
    solves:
      'Acorta el ciclo “cambio Jenkinsfile → commit → wait → fail” y evita que el controller se degrade solo.',
    when:
      'Cuando un Pipeline rojo te come la tarde, o cuando el disco/UI de Jenkins empieza a ir lento.',
    typicalError:
      'Editar a ciegas, 15 commits de “try fix”, y workspaces eternos que llenan el agent.',
  },
  blocks: [
    {
      id: 'replay',
      title: 'Replay, Snippet, Directive',
      bullets: [
        '`Replay` re-ejecuta el último build editando el script en UI. Ideal para un fix de sintaxis.',
        'Replay no sustituye Git: si funciona, porta el diff al `Jenkinsfile` y commitea.',
        'Snippet Generator: elige un step (`withCredentials`, `junit`) y copia sintaxis válida.',
        'Directive Generator: genera `options`, `when`, `agent` sin adivinar comas.',
      ],
    },
    {
      id: 'hygiene',
      title: 'Higiene de disco y workspace',
      bullets: [
        '`logRotator(numToKeepStr, artifactNumToKeepStr)` en cada job ruidoso.',
        '`cleanWs()` en `post { always }` si el agent es compartido.',
        'No archives el `node_modules` entero: solo el artefacto que alguien descarga.',
      ],
      code: `options {
    buildDiscarder(logRotator(numToKeepStr: '20', artifactNumToKeepStr: '10'))
    timeout(time: 30, unit: 'MINUTES')
}
post {
    always { cleanWs() }
}`,
    },
    {
      id: 'pitfalls',
      title: 'Pitfalls que queman horas',
      bullets: [
        'Workspace sucio: tests verdes en local, rojos en Jenkins (o al revés).',
        '`sh` se para en el primer comando que falla, pero de un pipe solo mira el último: `false | cat` pasa. Usa bash con `set -eo pipefail`.',
        'Credencial con ID distinto entre folders: “credentials not found” eterno.',
        'Reloj del agent desfasado: TLS y tokens “expirados”.',
      ],
      code: `// Verde aunque fallen los tests: manda el exit de tee
sh 'npm test | tee test.log'

// Rojo si fallan. Con #! propio, sh ya no añade -e: ponlo tú
sh '''#!/bin/bash
set -eo pipefail
npm test | tee test.log
'''`,
    },
  ],
  playground: {
    stack: 'generic',
    defaultToggles: toggles({
      timeout: true,
      logRotator: true,
      cleanWs: true,
    }),
    availableToggles: ALL_TOGGLES,
  },
  challenges: [
    {
      id: 'm8-c1',
      kind: 'decision',
      title: 'Decisión DevOps',
      prompt: 'Replay te deja el Pipeline en verde. ¿Cuál es el siguiente paso correcto?',
      choices: [
        {
          id: 'a',
          label: 'Dejar el script de Replay como fuente de verdad del job',
          correct: false,
          hint: 'El siguiente build vuelve a leer el `Jenkinsfile` de Git y pierdes el arreglo.',
        },
        {
          id: 'b',
          label: 'Llevar el diff al `Jenkinsfile` del repo y commitear',
          correct: true,
        },
        {
          id: 'c',
          label: 'Desactivar el SCM del job para no perder el Replay',
          correct: false,
          hint: 'Sin SCM pierdes historial, revisión y el resto de ramas.',
        },
      ],
      explanation:
        'Replay es un laboratorio. La fuente de verdad sigue siendo el `Jenkinsfile` versionado.',
    },
    {
      id: 'm8-c2',
      kind: 'fix',
      title: 'Arregla el Jenkinsfile',
      prompt: 'El historial guarda 400 builds con artefactos y el disco va al 95%. ¿Qué options añades?',
      brokenJenkinsfile: `pipeline {
    agent { label 'linux' }
    stages {
        stage('Build') { steps { sh 'make' } }
    }
}`,
      choices: [
        {
          id: 'a',
          label: "`buildDiscarder(logRotator(numToKeepStr: '20', artifactNumToKeepStr: '10'))`",
          correct: true,
        },
        {
          id: 'b',
          label: '`skipDefaultCheckout()`',
          correct: false,
          hint: 'Evita un checkout; no borra nada del historial.',
        },
        {
          id: 'c',
          label: '`timestamps()` solamente',
          correct: false,
          hint: 'Añade la hora al log; el disco sigue igual.',
        },
      ],
      explanation:
        '`logRotator` recorta historial y artefactos. `timestamps` ayuda a leer logs, no libera disco.',
    },
    {
      id: 'm8-c3',
      kind: 'decision',
      title: 'Workspace',
      prompt: 'Un agent compartido falla un día sí y otro no por ficheros leftover. ¿Qué higiene aplicas?',
      choices: [
        {
          id: 'a',
          label: '`cleanWs()` en `post { always }` y checkout limpio',
          correct: true,
        },
        {
          id: 'b',
          label: 'Desactivar los tests que fallan un día sí y otro no',
          correct: false,
          hint: 'Los tests avisan del problema: los ficheros seguirían ahí.',
        },
        {
          id: 'c',
          label: 'Subir el `timeout` a 6 horas y relanzar cuando falle',
          correct: false,
          hint: 'No falta tiempo: sobran ficheros del build anterior.',
        },
      ],
      explanation:
        'Los leftovers son un clásico de agents sticky. Limpia al terminar; no tapes el síntoma con más timeout.',
    },
  ],
  checklist: [
    { id: 'm8-k1', label: 'Uso Replay para probar y Git para guardar' },
    { id: 'm8-k2', label: 'Cada job ruidoso tiene logRotator' },
    { id: 'm8-k3', label: 'Los agents compartidos limpian workspace' },
  ],
}
