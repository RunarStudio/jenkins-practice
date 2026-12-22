import type { CurriculumModule } from '../../types/curriculum'
import { ALL_TOGGLES, toggles } from './helpers'

export const m4: CurriculumModule = {
  id: 'm4',
  number: 4,
  slug: 'credenciales-secretos',
  title: 'Credenciales y secretos sin dolor',
  shortTitle: 'Credenciales',
  minutes: 8,
  tags: ['withCredentials', 'credentials', 'masking', 'SSH'],
  summary: {
    solves:
      'Inyecta tokens, users y claves sin pegarlos en el `Jenkinsfile` ni filtrarlos en logs.',
    when:
      'Cualquier login a registry, cloud, Git o SSH. Si hay un secreto, no va en environment plano.',
    typicalError:
      '`echo $TOKEN` o `environment { TOKEN = credentials(\'id\') }` mal usado: el secreto acaba en consola o en un Replay.',
  },
  blocks: [
    {
      id: 'types',
      title: 'Tipos que vas a crear',
      bullets: [
        'Secret text: tokens de API.',
        'Secret file: kubeconfig, JSON de service account.',
        'Username/password: registries y basic auth.',
        'SSH Username with private key: deploys y Git por SSH.',
      ],
    },
    {
      id: 'withcredentials',
      title: 'withCredentials > credentials()',
      bullets: [
        '`withCredentials([...]) { sh \'…\' }` limita el secreto al bloque y lo enmascara.',
        '`credentials(\'id\')` en `environment` funciona, pero el binding vive todo el build.',
        'Nunca interpolar secretos en Groovy con comillas dobles sin necesidad.',
        'IDs estables: `registry-token`, no `token-dani-temp`.',
      ],
      code: `withCredentials([
    usernamePassword(
        credentialsId: 'registry-user',
        usernameVariable: 'REG_USER',
        passwordVariable: 'REG_PASS'
    )
]) {
    sh 'echo "$REG_PASS" | docker login -u "$REG_USER" --password-stdin registry.example.com'
}`,
    },
    {
      id: 'scope',
      title: 'Scope y masking',
      bullets: [
        'Credenciales de folder: el job solo ve las de su carpeta + globales permitidas.',
        'Masking oculta el valor exacto; no oculta un secreto transformado (base64, substring).',
        'Rota IDs comprometidos; no “arregles” el log a mano.',
      ],
      note: 'Contenido genérico: usa IDs de ejemplo. Nunca pegues secretos reales en este repo ni en un Jenkinsfile.',
    },
  ],
  playground: {
    stack: 'docker',
    defaultToggles: toggles({
      withCredentials: true,
      when: true,
      dockerAgent: true,
    }),
    availableToggles: ALL_TOGGLES,
  },
  challenges: [
    {
      id: 'm4-c1',
      kind: 'fix',
      title: 'Arregla el Jenkinsfile',
      prompt: 'El token está hardcodeado. Elige el reemplazo seguro.',
      brokenJenkinsfile: `stage('Publish') {
    steps {
        sh 'docker login -u ci -p SuperSecret123 registry.example.com'
    }
}`,
      choices: [
        {
          id: 'a',
          label: "withCredentials([string(credentialsId: 'registry-token', variable: 'TOKEN')]) { sh 'echo \"$TOKEN\" | docker login … --password-stdin' }",
          correct: true,
        },
        {
          id: 'b',
          label: "environment { TOKEN = 'SuperSecret123' }",
          correct: false,
        },
        {
          id: 'c',
          label: 'Pasar el token como parámetro del job y loguearlo para debug',
          correct: false,
        },
      ],
      explanation:
        '`withCredentials` lee el secreto del store de Jenkins, lo enmascara y lo limita al bloque. Un parámetro queda en el historial del build.',
    },
    {
      id: 'm4-c2',
      kind: 'decision',
      title: 'Decisión DevOps',
      prompt: 'Un kubeconfig debe existir como fichero en el agent. ¿Qué tipo de credencial usas?',
      choices: [
        { id: 'a', label: 'Secret text con el YAML en una línea', correct: false },
        { id: 'b', label: 'Secret file + `withCredentials` binding a una variable de path', correct: true },
        { id: 'c', label: 'Copiar el kubeconfig al repo y hacer `.gitignore`', correct: false },
      ],
      explanation:
        'Secret file monta el fichero solo durante el binding. El path vive en la variable; el contenido no se escribe en Git.',
    },
    {
      id: 'm4-c3',
      kind: 'decision',
      title: 'Masking',
      prompt: 'Haces `echo` del token en Base64 “para debug”. ¿Qué ocurre?',
      choices: [
        { id: 'a', label: 'Jenkins enmascara cualquier transformación del secreto', correct: false },
        { id: 'b', label: 'El valor Base64 puede aparecer en claro: el masking es del literal original', correct: true },
        { id: 'c', label: 'Replay borra automáticamente los secretos', correct: false },
      ],
      explanation:
        'El masker busca el string original. Si lo transformas, el derivado puede filtrarse. No imprimas secretos, ni siquiera “ofuscados”.',
    },
  ],
  checklist: [
    { id: 'm4-k1', label: 'Elijo el tipo de credencial correcto' },
    { id: 'm4-k2', label: 'Envuelvo el uso en `withCredentials`' },
    { id: 'm4-k3', label: 'No imprimo ni transformo secretos en logs' },
  ],
}
