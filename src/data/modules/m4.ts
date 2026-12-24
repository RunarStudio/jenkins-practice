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
        'Nunca interpoles secretos en Groovy: con comillas dobles el valor entra en el comando y se ve en la lista de procesos.',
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
}

// MAL: Groovy pega el secreto en el comando
sh "curl -H 'Authorization: Bearer \${TOKEN}' https://api.example.com"
// BIEN: la shell lee la variable
sh 'curl -H "Authorization: Bearer $TOKEN" https://api.example.com'`,
    },
    {
      id: 'scope',
      title: 'Scope y masking',
      bullets: [
        'Credenciales de folder: el job solo ve las de su carpeta + globales permitidas.',
        'Masking oculta el valor y algunas variantes (también su Base64); no oculta un secreto cortado, invertido o en hex.',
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
          label: '`withCredentials([string(credentialsId: \'registry-token\', variable: \'TOKEN\')]) { sh \'echo "$TOKEN" | docker login … --password-stdin\' }`',
          correct: true,
        },
        {
          id: 'b',
          label: "`environment { TOKEN = 'SuperSecret123' }`",
          correct: false,
          hint: 'Sigue escrito en el `Jenkinsfile` y en Git: solo cambia de línea.',
        },
        {
          id: 'c',
          label: 'Pasar el token como parámetro del job y loguearlo para debug',
          correct: false,
          hint: 'El parámetro queda guardado en el build y el log lo lee cualquiera con acceso.',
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
        {
          id: 'a',
          label: 'Secret text con el YAML en una línea y un `echo` a fichero',
          correct: false,
          hint: 'Tendrías que escribir tú el fichero y acordarte de borrarlo.',
        },
        {
          id: 'b',
          label: 'Secret file: `withCredentials` te da la ruta en una variable',
          correct: true,
        },
        {
          id: 'c',
          label: 'Copiar el kubeconfig al repo y añadirlo después a `.gitignore`',
          correct: false,
          hint: 'Si Git lo ignora, no llega al agent; si no lo ignora, el secreto acaba en Git.',
        },
      ],
      explanation:
        'Secret file monta el fichero solo durante el binding. El path vive en la variable; el contenido no se escribe en Git.',
    },
    {
      id: 'm4-c3',
      kind: 'decision',
      title: 'Masking',
      prompt: 'Haces `echo "$TOKEN" | rev` “para debug”. ¿Qué sale en el log?',
      choices: [
        {
          id: 'a',
          label: 'Asteriscos: Jenkins enmascara cualquier transformación',
          correct: false,
          hint: 'El masking busca textos concretos; no sabe qué hiciste con el secreto.',
        },
        {
          id: 'b',
          label: 'El token al revés: esa forma no se enmascara',
          correct: true,
        },
        {
          id: 'c',
          label: 'Nada: Jenkins corta el build al detectar el secreto',
          correct: false,
          hint: 'Jenkins no para el build: solo sustituye lo que reconoce.',
        },
      ],
      explanation:
        'El masking busca el secreto y unas pocas variantes, como su Base64. Invertido, cortado con `cut` o en hex sale en claro. No imprimas secretos, ni siquiera “ofuscados”.',
    },
  ],
  checklist: [
    { id: 'm4-k1', label: 'Elijo el tipo de credencial correcto' },
    { id: 'm4-k2', label: 'Envuelvo el uso en `withCredentials`' },
    { id: 'm4-k3', label: 'No imprimo ni transformo secretos en logs' },
  ],
}
