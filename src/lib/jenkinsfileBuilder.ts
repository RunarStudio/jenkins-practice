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
    hint: 'Ejecuta el build en un contenedor efímero, no en el controller.',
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
    hint: 'Publica solo en main; evita deploys desde PRs.',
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

type StackRecipe = {
  image: string
  install: string
  test: string
  lint: string
  build: string
  publish: string
}

const STACKS: Record<StackId, StackRecipe> = {
  generic: {
    image: 'alpine:3.20',
    install: "echo 'install deps'",
    test: "echo 'unit tests'",
    lint: "echo 'lint'",
    build: "echo 'package'",
    publish: "echo 'publish'",
  },
  node: {
    image: 'node:20-alpine',
    install: 'npm ci',
    test: 'npm test -- --watchAll=false',
    lint: 'npm run lint',
    build: 'npm run build',
    publish: 'npm publish --access restricted',
  },
  python: {
    image: 'python:3.12-alpine',
    install: 'pip install -r requirements.txt',
    test: 'pytest --junit-xml test-reports/results.xml',
    lint: 'ruff check .',
    build: 'pyinstaller --onefile sources/add2vals.py',
    publish: 'twine upload dist/*',
  },
  maven: {
    image: 'maven:3.9.9-eclipse-temurin-21',
    install: 'mvn -B -DskipTests dependency:go-offline',
    test: 'mvn -B test',
    lint: 'mvn -B -DskipTests verify',
    build: 'mvn -B -DskipTests clean package',
    publish: 'mvn -B -DskipTests deploy',
  },
  docker: {
    image: 'docker:27-cli',
    install: 'docker version',
    test: 'docker image inspect app:ci',
    lint: 'docker build --target lint -t app:lint .',
    build: 'docker build -t app:ci .',
    publish:
      'docker tag app:ci registry.example.com/app:${BUILD_NUMBER} && docker push registry.example.com/app:${BUILD_NUMBER}',
  },
}

function push(
  lines: JenkinsfileLine[],
  text: string,
  note?: string,
): void {
  lines.push(note ? { text, note } : { text })
}

export function buildJenkinsfile(options: {
  toggles: PlaygroundToggles
  stack: StackId
}): BuiltJenkinsfile {
  const { toggles, stack } = options
  const recipe = STACKS[stack]
  const lines: JenkinsfileLine[] = []

  push(lines, 'pipeline {', 'Bloque raíz obligatorio de Declarative Pipeline.')

  if (toggles.dockerAgent) {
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
    if (stack === 'docker') {
      push(
        lines,
        "            args '-v /var/run/docker.sock:/var/run/docker.sock'",
        'Monta el socket solo en agents dedicados a build de imágenes.',
      )
    }
    push(lines, '        }')
    push(lines, '    }')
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
  push(lines, '    }')
  push(lines, '    stages {')
  push(lines, "        stage('Build') {")
  push(lines, '            steps {')
  push(lines, `                sh '${recipe.install}'`)
  push(lines, `                sh '${recipe.build}'`)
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
    push(lines, '                    steps {')
    push(lines, `                        sh '${recipe.test}'`)
    push(lines, '                    }')
    push(lines, '                }')
    push(lines, "                stage('Lint') {")
    push(lines, '                    steps {')
    push(lines, `                        sh '${recipe.lint}'`)
    push(lines, '                    }')
    push(lines, '                }')
    push(lines, '            }')
    push(lines, '        }')
  } else {
    push(lines, "        stage('Test') {")
    push(lines, '            steps {')
    push(lines, `                sh '${recipe.test}'`)
    push(lines, '            }')
    push(lines, '        }')
  }

  if (toggles.withCredentials || toggles.when) {
    push(lines, "        stage('Publish') {")
    if (toggles.when) {
      push(
        lines,
        "            when { branch 'main' }",
        'when evita publicar desde PRs o ramas de feature.',
      )
    }
    push(lines, '            steps {')
    if (toggles.withCredentials) {
      push(
        lines,
        "                withCredentials([string(credentialsId: 'registry-token', variable: 'TOKEN')]) {",
        'withCredentials enmascara TOKEN en logs; no uses echo del secreto.',
      )
      push(lines, `                    sh '${recipe.publish}'`)
      push(lines, '                }')
    } else {
      push(lines, `                sh '${recipe.publish}'`)
    }
    push(lines, '            }')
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
