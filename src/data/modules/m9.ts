import type { CurriculumModule } from '../../types/curriculum'
import { ALL_TOGGLES, toggles } from './helpers'

export const m9: CurriculumModule = {
  id: 'm9',
  number: 9,
  slug: 'mapa-migracion',
  title: 'Mapa de migración CI/CD → Jenkins',
  shortTitle: 'Migración CI/CD',
  minutes: 10,
  tags: ['migración', 'YAML', 'cache', 'secrets', 'artifacts', 'triggers'],
  summary: {
    solves:
      'Traduce conceptos YAML genéricos (steps, caches, services, secrets) a patrones Declarative sin copiar YAML a Groovy.',
    when:
      'Cuando ya operas otro CI y necesitas el equivalente Jenkins sin perderte en plugins el día 1.',
    typicalError:
      'Traducir línea a línea el YAML y acabar con un `script {}` gigante que nadie puede Replay-ear.',
  },
  blocks: [
    {
      id: 'method',
      title: 'Método de migración',
      bullets: [
        '1. Dibuja stages: install, test, package, publish.',
        '2. Elige agent/Docker por toolchain.',
        '3. Mapea secrets → `withCredentials`.',
        '4. Mapea triggers → Multibranch + webhook.',
        '5. Recorta: Jenkins no necesita clonar cada key del YAML.',
      ],
    },
    {
      id: 'keep',
      title: 'Qué conservar del CI anterior',
      bullets: [
        'Los comandos reales (`npm ci`, `pytest`, `mvn -B`).',
        'La política: qué corre en PR vs main.',
        'Los artefactos que alguien descarga.',
        'Los timeouts y la concurrencia por rama.',
      ],
    },
    {
      id: 'cut',
      title: 'Qué no portes el día 1',
      bullets: [
        'Cada key YAML convertida a un `script {}` gigante.',
        'Caches mágicos sin decidir volumen, agent sticky o plugin.',
        'Un job freestyle paralelo “por si el Pipeline falla”.',
        'Secretos copiados a parameters para “ir más rápido”.',
      ],
    },
  ],
  playground: {
    stack: 'generic',
    defaultToggles: toggles({
      dockerAgent: true,
      timeout: true,
      withCredentials: true,
      when: true,
      cleanWs: true,
    }),
    availableToggles: ALL_TOGGLES,
  },
  challenges: [
    {
      id: 'm9-c1',
      kind: 'decision',
      title: 'Decisión DevOps',
      prompt: 'En YAML, `secrets.REGISTRY_TOKEN` se inyecta como env. ¿Equivalente Jenkins sano?',
      choices: [
        {
          id: 'a',
          label: "`withCredentials([string(credentialsId: 'registry-token', variable: 'REGISTRY_TOKEN')])`",
          correct: true,
        },
        { id: 'b', label: 'Pegar el token en `environment` del Jenkinsfile', correct: false },
        { id: 'c', label: 'Guardarlo como parámetro string del job', correct: false },
      ],
      explanation:
        'El store de credenciales + `withCredentials` replica el secreto inyectado, con masking y sin vivir en Git.',
    },
    {
      id: 'm9-c2',
      kind: 'decision',
      title: 'Services',
      prompt: 'El YAML levanta un Postgres de servicio para tests. ¿Enfoque Jenkins razonable el día 1?',
      choices: [
        {
          id: 'a',
          label: 'Agent Docker + `docker run`/compose del servicio en un stage, o sidecar documentado',
          correct: true,
        },
        { id: 'b', label: 'Instalar Postgres en el controller', correct: false },
        { id: 'c', label: 'Saltar los tests de integración hasta “más adelante” sin ticket', correct: false },
      ],
      explanation:
        'Jenkins no clona el bloque `services:` tal cual. El patrón portable es un agent con Docker y un servicio efímero en el Pipeline.',
    },
    {
      id: 'm9-c3',
      kind: 'fix',
      title: 'Arregla el mapeo',
      prompt: 'Este Jenkinsfile intenta imitar `if: branch == main` con Groovy suelto. Elige el patrón Declarative.',
      brokenJenkinsfile: `stage('Publish') {
    steps {
        script {
            if (env.BRANCH_NAME == 'main') {
                sh './publish.sh'
            }
        }
    }
}`,
      choices: [
        { id: 'a', label: "`when { branch 'main' }` en el stage Publish", correct: true },
        { id: 'b', label: 'Dejar el `script {}`: es más explícito', correct: false },
        { id: 'c', label: 'Mover el if al `agent`', correct: false },
      ],
      explanation:
        '`when` deja el stage visible como skipped en la UI. El `if` dentro de `script` oculta la intención y ensucia Replay.',
    },
  ],
  checklist: [
    { id: 'm9-k1', label: 'Puedo mapear steps, secrets, artifacts y triggers' },
    { id: 'm9-k2', label: 'No traduzco YAML a un script Groovy monolítico' },
    { id: 'm9-k3', label: 'Tengo un Jenkinsfile Declarative equivalente al pipeline anterior' },
  ],
  migration: [
    {
      id: 'steps',
      yamlConcept: 'steps / commands',
      yamlExample: 'steps:\n  - run: npm ci\n  - run: npm test',
      jenkinsPattern: "stage('Test') {\n  steps {\n    sh 'npm ci'\n    sh 'npm test'\n  }\n}",
      note: 'Un `stage` Jenkins ≈ un job YAML. Los `run` se vuelven `sh`.',
    },
    {
      id: 'runs-on',
      yamlConcept: 'runs-on / image',
      yamlExample: 'runs-on: ubuntu-latest\ncontainer: node:20',
      jenkinsPattern: "agent {\n  docker {\n    image 'node:20-alpine'\n    label 'linux && docker'\n  }\n}",
      note: 'La imagen del container YAML es el Docker agent. El label elige el pool.',
    },
    {
      id: 'cache',
      yamlConcept: 'cache',
      yamlExample: 'cache:\n  paths: [~/.npm]',
      jenkinsPattern: "agent {\n  docker {\n    image 'node:20-alpine'\n    args '-v $HOME/.npm:/root/.npm'\n  }\n}",
      note: 'Jenkins no tiene cache key nativo. Volumen del agent o plugin de cache.',
    },
    {
      id: 'services',
      yamlConcept: 'services',
      yamlExample: 'services:\n  postgres:\n    image: postgres:16',
      jenkinsPattern: "stage('IT') {\n  steps {\n    sh 'docker run -d --name pg postgres:16'\n    sh 'npm run test:it'\n  }\n}",
      note: 'Servicio efímero en el agent Docker. Limpia el contenedor en `post`.',
    },
    {
      id: 'secrets',
      yamlConcept: 'secrets',
      yamlExample: 'env:\n  TOKEN: ${{ secrets.TOKEN }}',
      jenkinsPattern: "withCredentials([string(\n  credentialsId: 'api-token',\n  variable: 'TOKEN'\n)]) {\n  sh './deploy.sh'\n}",
      note: 'El ID vive en Jenkins. El valor nunca entra al Git.',
    },
    {
      id: 'artifacts',
      yamlConcept: 'artifacts',
      yamlExample: 'artifacts:\n  paths: [dist/]',
      jenkinsPattern: "post {\n  success {\n    archiveArtifacts 'dist/**'\n  }\n}",
      note: 'Igual que el tutorial Python: archiva solo el entregable.',
    },
    {
      id: 'triggers',
      yamlConcept: 'triggers / on',
      yamlExample: 'on:\n  push:\n  pull_request:',
      jenkinsPattern: '// Job Multibranch + webhook del SCM\nwhen { changeRequest() }\nwhen { branch \'main\' }',
      note: 'El discovery sustituye `on:`. `when` decide qué stages corren.',
    },
    {
      id: 'needs',
      yamlConcept: 'needs / stages order',
      yamlExample: 'deploy:\n  needs: [test]',
      jenkinsPattern: "stages {\n  stage('Test') { … }\n  stage('Deploy') { … }\n}",
      note: 'Declarative es secuencial por defecto. `parallel` es la excepción explícita.',
    },
    {
      id: 'matrix',
      yamlConcept: 'matrix',
      yamlExample: 'strategy:\n  matrix:\n    node: [18, 20, 22]',
      jenkinsPattern: "matrix {\n  axes {\n    axis {\n      name 'NODE'\n      values '18', '20', '22'\n    }\n  }\n  stages { … }\n}",
      note: 'Misma idea: producto cartesiano de ejes. Usa `excludes` para huecos.',
    },
    {
      id: 'if',
      yamlConcept: 'if / rules',
      yamlExample: 'if: github.ref == \'refs/heads/main\'',
      jenkinsPattern: "when { branch 'main' }",
      note: 'Prefiere `when` a un `if` dentro de `script {}`.',
    },
    {
      id: 'timeout',
      yamlConcept: 'timeout',
      yamlExample: 'timeout-minutes: 20',
      jenkinsPattern: "options {\n  timeout(time: 20, unit: 'MINUTES')\n}",
      note: 'Puede ir a nivel pipeline o de stage.',
    },
    {
      id: 'concurrency',
      yamlConcept: 'concurrency',
      yamlExample: 'concurrency:\n  group: ${{ github.ref }}\n  cancel-in-progress: true',
      jenkinsPattern: "options {\n  disableConcurrentBuilds(abortPrevious: true)\n}",
      note: 'En PRs, abortar el build anterior ahorra executors.',
    },
  ],
}
