import type {
  BuiltJenkinsfile,
  JenkinsfileLine,
  PlaygroundToggleId,
  PlaygroundToggles,
  StackId,
} from '../types/curriculum'

export const PLAYGROUND_TOGGLES: {
  id: PlaygroundToggleId
  label: string
  hint: string
}[] = [
  {
    id: 'dockerAgent',
    label: 'Docker agent',
    hint: 'Ejecuta el build en un contenedor efímero, no en el controller. El stack Docker no lo usa: construye con el Docker del agent.',
  },
  {
    id: 'timeout',
    label: 'timeout',
    hint: 'Corta builds colgados antes de quemar executors.',
  },
  {
    id: 'logRotator',
    label: 'logRotator',
    hint: 'Limita historial y artefactos para no llenar el disco.',
  },
  {
    id: 'withCredentials',
    label: 'withCredentials',
    hint: 'Inyecta secretos enmascarados solo en el step que los usa.',
  },
  {
    id: 'parallel',
    label: 'parallel',
    hint: 'Corre unit + lint a la vez cuando hay executors libres.',
  },
  {
    id: 'when',
    label: 'when',
    hint: 'Publica solo en main. branch necesita un job Multibranch: en uno clásico el stage se salta siempre.',
  },
  {
    id: 'cleanWs',
    label: 'cleanWs',
    hint: 'Borra el workspace al terminar para higiene y disco.',
  },
]

export const DEFAULT_TOGGLES: PlaygroundToggles = {
  dockerAgent: true,
  timeout: true,
  logRotator: true,
  withCredentials: false,
  parallel: false,
  when: false,
  cleanWs: true,
}

type ShStep = string | string[]

type StackRecipe = {
  image?: string
  needsHome?: boolean
  install: string
  test: string
  testNote?: string
  report?: string
  lint: string
  lintNote?: string
  build: string
  archive?: string
  publish: ShStep[]
  publishNote?: string
  secret: {
    binding: string
    note: string
    publish: ShStep[]
    cleanup?: string
  }
}

const STACKS: Record<StackId, StackRecipe> = {
  generic: {
    image: 'alpine:3.20',
    install: 'echo "install deps"',
    test: 'echo "unit tests"',
    lint: 'echo "lint"',
    build: 'echo "package"',
    publish: ['echo "publish"'],
    secret: {
      binding: "string(credentialsId: 'registry-token', variable: 'TOKEN')",
      note: 'withCredentials enmascara TOKEN en logs. Cambia el echo por tu comando de publicación y pásale "$TOKEN".',
      publish: ['test -n "$TOKEN" && echo "publish"'],
    },
  },
  node: {
    image: 'node:24-alpine',
    needsHome: true,
    install: 'npm ci',
    test: 'npm test -- --watchAll=false',
    testNote:
      'npm test no escribe un informe por sí solo: añade un reporter JUnit (jest-junit) y publícalo con post { always { junit } }.',
    lint: 'npm run lint',
    build: 'npm run build',
    publish: ["npm publish --registry https://registry.example.com/"],
    secret: {
      binding: "string(credentialsId: 'registry-token', variable: 'TOKEN')",
      note: 'El .npmrc guarda el texto ${TOKEN}, no el secreto: npm lo sustituye al publicar.',
      publish: [
        [
          "echo '//registry.example.com/:_authToken=${TOKEN}' >> .npmrc",
          "npm publish --registry 'https://registry.example.com/'",
        ],
      ],
    },
  },
  python: {
    image: 'python:3.12',
    needsHome: true,
    install:
      'python3 -m venv .venv && .venv/bin/python -m pip install -r requirements.txt pytest ruff pyinstaller build twine',
    test: '.venv/bin/python -m pytest --junit-xml test-reports/results.xml',
    report: 'test-reports/results.xml',
    lint: '.venv/bin/python -m ruff check .',
    build: '.venv/bin/python -m PyInstaller --onefile sources/add2vals.py',
    archive: 'dist/add2vals',
    publish: [
      '.venv/bin/python -m build --wheel',
      '.venv/bin/python -m twine upload --non-interactive --repository-url https://registry.example.com/ dist/*.whl',
    ],
    publishNote:
      'twine solo acepta paquetes Python: se sube el wheel (necesita pyproject.toml), no el ejecutable.',
    secret: {
      binding: "string(credentialsId: 'registry-token', variable: 'TWINE_PASSWORD')",
      note: 'twine lee TWINE_PASSWORD del entorno: el token no aparece en el comando.',
      publish: [
        '.venv/bin/python -m build --wheel',
        '.venv/bin/python -m twine upload --non-interactive -u __token__ --repository-url https://registry.example.com/ dist/*.whl',
      ],
    },
  },
  maven: {
    image: 'maven:3.9.9-eclipse-temurin-21',
    needsHome: true,
    install: 'mvn -B -DskipTests dependency:go-offline',
    test: 'mvn -B test',
    report: 'target/surefire-reports/*.xml',
    lint: 'mvn -B checkstyle:check',
    lintNote:
      'Checkstyle lee el código sin compilarlo. Pon tus reglas en el pom: sin configurar aplica las de Sun, que casi ningún proyecto cumple.',
    build: 'mvn -B -DskipTests clean package',
    publish: ['mvn -B -DskipTests deploy'],
    secret: {
      binding: "file(credentialsId: 'maven-settings', variable: 'MAVEN_SETTINGS')",
      note: 'Secret file con tu settings.xml: su <server> lleva el login y su id coincide con el de distributionManagement.',
      publish: ['mvn -B -s "$MAVEN_SETTINGS" -DskipTests deploy'],
    },
  },
  docker: {
    install: 'docker version',
    test: 'docker image inspect app:ci',
    lint: 'docker build --target lint -t app:lint .',
    build: 'docker build -t app:ci .',
    publish: [
      'docker tag app:ci registry.example.com/app:${BUILD_NUMBER} && docker push registry.example.com/app:${BUILD_NUMBER}',
    ],
    secret: {
      binding: "string(credentialsId: 'registry-token', variable: 'TOKEN')",
      note: 'El token entra por stdin: no aparece en el comando ni en la lista de procesos.',
      publish: [
        'echo "$TOKEN" | docker login registry.example.com -u ci --password-stdin',
        'docker tag app:ci registry.example.com/app:${BUILD_NUMBER} && docker push registry.example.com/app:${BUILD_NUMBER}',
      ],
      cleanup: 'docker logout registry.example.com',
    },
  },
}

function push(
  lines: JenkinsfileLine[],
  text: string,
  note?: string,
): void {
  lines.push(note ? { text, note } : { text })
}

function pushSh(
  lines: JenkinsfileLine[],
  indent: string,
  step: ShStep,
  note?: string,
): void {
  if (typeof step === 'string') {
    push(lines, `${indent}sh '${step}'`, note)
    return
  }
  push(lines, `${indent}sh '''`, note)
  for (const command of step) push(lines, `${indent}    ${command}`)
  push(lines, `${indent}'''`)
}

function pushTest(
  lines: JenkinsfileLine[],
  indent: string,
  recipe: StackRecipe,
): void {
  push(lines, `${indent}steps {`)
  pushSh(lines, `${indent}    `, recipe.test, recipe.testNote)
  push(lines, `${indent}}`)
  if (!recipe.report) return
  push(lines, `${indent}post {`)
  push(
    lines,
    `${indent}    always { junit '${recipe.report}' }`,
    'junit va en post { always }: el informe se publica aunque fallen los tests.',
  )
  push(lines, `${indent}}`)
}

export function buildJenkinsfile(options: {
  toggles: PlaygroundToggles
  stack: StackId
}): BuiltJenkinsfile {
  const { toggles, stack } = options
  const recipe = STACKS[stack]
  const lines: JenkinsfileLine[] = []

  push(lines, 'pipeline {', 'Bloque raíz obligatorio de Declarative Pipeline.')

  if (recipe.image && toggles.dockerAgent) {
    push(lines, '    agent {', 'El agent define DÓNDE corre el Pipeline.')
    push(lines, '        docker {')
    push(
      lines,
      `            image '${recipe.image}'`,
      'Imagen efímera: el entorno del build viaja con el Jenkinsfile.',
    )
    push(
      lines,
      "            label 'linux && docker'",
      'Solo agents con Docker; nunca el controller.',
    )
    push(lines, '        }')
    push(lines, '    }')
  } else if (!recipe.image) {
    push(
      lines,
      "    agent { label 'linux && docker' }",
      'docker build usa el Docker del agent: dentro de un contenedor harían falta el socket y permisos para usarlo.',
    )
  } else {
    push(
      lines,
      "    agent { label 'linux' }",
      'Label explícito: evita agent any en el controller.',
    )
  }

  if (toggles.timeout || toggles.logRotator) {
    push(lines, '    options {', 'options aplica políticas globales del job.')
    if (toggles.timeout) {
      push(
        lines,
        "        timeout(time: 20, unit: 'MINUTES')",
        'timeout mata el build si se cuelga (red, lock, test infinito).',
      )
    }
    if (toggles.logRotator) {
      push(
        lines,
        "        buildDiscarder(logRotator(numToKeepStr: '20', artifactNumToKeepStr: '10'))",
        'logRotator evita que el disco del controller se llene de historial.',
      )
    }
    push(lines, '        disableConcurrentBuilds()')
    push(lines, '    }')
  } else {
    push(lines, '    options {')
    push(lines, '        disableConcurrentBuilds()')
    push(lines, '    }')
  }

  push(lines, '    environment {')
  push(lines, "        CI = 'true'")
  if (recipe.needsHome && toggles.dockerAgent) {
    push(
      lines,
      '        HOME = "${WORKSPACE_TMP}"',
      'El usuario del contenedor puede no tener un HOME con permisos: npm, pip y Maven guardan aquí su caché, fuera del código.',
    )
  }
  push(lines, '    }')
  push(lines, '    stages {')
  push(lines, "        stage('Build') {")
  push(lines, '            steps {')
  pushSh(lines, '                ', recipe.install)
  pushSh(lines, '                ', recipe.build)
  if (recipe.archive) {
    push(
      lines,
      `                archiveArtifacts '${recipe.archive}'`,
      'archiveArtifacts guarda el ejecutable en el build para descargarlo.',
    )
  }
  push(lines, '            }')
  push(lines, '        }')

  if (toggles.parallel) {
    push(
      lines,
      "        stage('Checks') {",
      'parallel lanza stages hermanos; failFast aborta el resto si uno falla.',
    )
    push(lines, '            failFast true')
    push(lines, '            parallel {')
    push(lines, "                stage('Unit') {")
    pushTest(lines, '                    ', recipe)
    push(lines, '                }')
    push(lines, "                stage('Lint') {")
    push(lines, '                    steps {')
    pushSh(lines, '                        ', recipe.lint, recipe.lintNote)
    push(lines, '                    }')
    push(lines, '                }')
    push(lines, '            }')
    push(lines, '        }')
  } else {
    push(lines, "        stage('Test') {")
    pushTest(lines, '            ', recipe)
    push(lines, '        }')
  }

  if (toggles.withCredentials || toggles.when) {
    push(lines, "        stage('Publish') {")
    if (toggles.when) {
      push(
        lines,
        "            when { branch 'main' }",
        'when evita publicar desde PRs o ramas de feature. branch solo funciona en Multibranch: en un job clásico este stage se salta siempre.',
      )
    }
    push(lines, '            steps {')
    if (toggles.withCredentials) {
      push(
        lines,
        `                withCredentials([${recipe.secret.binding}]) {`,
        recipe.secret.note,
      )
      for (const step of recipe.secret.publish) {
        pushSh(lines, '                    ', step)
      }
      push(lines, '                }')
    } else {
      for (const step of recipe.publish) {
        pushSh(lines, '                ', step, recipe.publishNote)
      }
    }
    push(lines, '            }')
    if (toggles.withCredentials && recipe.secret.cleanup) {
      push(lines, '            post {')
      push(
        lines,
        `                always { sh '${recipe.secret.cleanup}' }`,
        'Borra el login del agent aunque falle el push.',
      )
      push(lines, '            }')
    }
    push(lines, '        }')
  }

  push(lines, '    }')

  if (toggles.cleanWs) {
    push(lines, '    post {', 'post corre al final, independiente del resultado.')
    push(lines, '        always {')
    push(
      lines,
      '            cleanWs()',
      'cleanWs() deja el agent limpio para el siguiente job.',
    )
    push(lines, '        }')
    push(lines, '    }')
  }

  push(lines, '}')

  return {
    source: lines.map((line) => line.text).join('\n'),
    lines,
  }
}

export function togglePlayground(
  current: PlaygroundToggles,
  id: PlaygroundToggleId,
): PlaygroundToggles {
  return { ...current, [id]: !current[id] }
}
