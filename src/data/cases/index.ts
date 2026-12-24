import type { BuildCase } from '../../types/curriculum'

const FILES = import.meta.glob<string>('./*/*.{txt,jenkinsfile}', {
  query: '?raw',
  import: 'default',
  eager: true,
})

type CaseFiles = 'brokenLog' | 'fixedLog' | 'brokenJenkinsfile' | 'fixedJenkinsfile'

const CASES: Omit<BuildCase, 'number' | CaseFiles>[] = [
  {
    id: 'comillas',
    job: 'web-paquete',
    title: 'El Pipeline ni arranca',
    prompt: 'El build cae al instante y no hay ningún stage que mirar.',
    culprits: [
      'WorkflowScript: 6: Expected a symbol @ line 6, column 17.',
      "sh 'grep 'version' package.json'",
      '^',
    ],
    clues: [
      {
        match: 'MultipleCompilationErrors',
        hint: 'Vas bien: el `Jenkinsfile` no compila. ¿En qué línea?',
      },
      { match: '1 error', hint: 'Es el recuento. El error está justo encima.' },
      { match: 'Checking out', hint: 'El checkout fue bien: Jenkins sí leyó el `Jenkinsfile`.' },
      { match: 'Commit message', hint: 'Dice qué commit se construye, no qué falla.' },
    ],
    found:
      '`WorkflowScript: 6` es la línea 6 de tu `Jenkinsfile`. Groovy no la entiende, así que no arranca nada.',
    fixPrompt: '¿Cómo escribes la línea 6?',
    fixes: [
      { id: 'a', label: "`sh 'grep \"version\" package.json'`", correct: true },
      {
        id: 'b',
        label: '`sh "grep "version" package.json"`',
        correct: false,
        hint: 'Mismo choque con otras comillas: la segunda `"` cierra el texto.',
      },
      {
        id: 'c',
        label: "`sh 'grep ''version'' package.json'`",
        correct: false,
        hint: 'Doblar la comilla no la escapa en Groovy: sale el mismo error.',
      },
    ],
    explanation:
      'La comilla simple de `version` cerraba el texto de `sh`. Alterna: simples por fuera, dobles por dentro. Si no hay stages, el problema está en el `Jenkinsfile`, no en tu código.',
    review: { label: 'M8 · Replay y Snippet Generator', href: '/modulo/debugging-afinado?focus=replay' },
  },
  {
    id: 'credencial',
    job: 'web-publish',
    title: 'Publish cae sin ejecutar nada',
    prompt: 'La imagen se construye, pero Publish falla sin lanzar ni un comando.',
    culprits: ["ERROR: Could not find credentials entry with ID 'registry-tokn'"],
    clues: [
      {
        match: '{ (Publish)',
        hint: 'Aquí empieza el stage que falla, y no hay ningún `+` debajo. ¿Qué error lo explica?',
      },
      { match: 'sha256', hint: 'Es la imagen recién construida: Build fue bien.' },
      { match: 'docker build', hint: 'Este comando funcionó: debajo sale el ID de la imagen.' },
    ],
    found: 'Jenkins no encuentra la credencial, así que ni entra en el bloque `withCredentials`.',
    fixPrompt:
      'En Jenkins hay una credencial de tipo Secret text con el ID `registry-token`. ¿Qué cambias?',
    fixes: [
      { id: 'a', label: "`credentialsId: 'registry-token'`", correct: true },
      {
        id: 'b',
        label: "`variable: 'registry-token'`",
        correct: false,
        hint: '`variable` es el nombre que verá la shell. El ID buscado sigue siendo `registry-tokn`.',
      },
      {
        id: 'c',
        label: "`usernamePassword(credentialsId: 'registry-token', …)`",
        correct: false,
        hint: 'El ID ya existe, pero es un Secret text: Jenkins se queja de que esperaba otro tipo.',
      },
    ],
    explanation:
      'El ID tiene que coincidir letra por letra, y el binding con el tipo de credencial. Este error sale al final del log, después de `End of Pipeline`: mira siempre las últimas líneas.',
    review: { label: 'M4 · withCredentials', href: '/modulo/credenciales-secretos?focus=withcredentials' },
  },
  {
    id: 'lockfile',
    job: 'web-test',
    title: 'Install falla y los tests no corren',
    prompt: 'Alguien añadió una dependencia. En su portátil todo va bien.',
    culprits: [
      'npm error `npm ci` can only install packages when your package.json and package-lock.json or npm-shrinkwrap.json are in sync. Please update your lock file with `npm install` before continuing.',
      'npm error Missing: is-odd@3.0.1 from lock file',
      'npm error Missing: is-number@6.0.0 from lock file',
    ],
    clues: [
      { match: 'EUSAGE', hint: 'Es el código del error. La explicación viene justo debajo.' },
      { match: '+ npm ci', hint: 'Es el comando que falla. ¿Qué respondió npm?' },
      { match: 'Commit message', hint: 'Buena pista de qué cambió, pero no dice qué falla.' },
    ],
    found: '`package.json` pide `is-odd`, pero `package-lock.json` no lo conoce.',
    fixPrompt: '¿Cómo lo arreglas para que todos los builds instalen lo mismo?',
    fixes: [
      {
        id: 'a',
        label: 'Correr `npm install` en local y commitear `package-lock.json`',
        correct: true,
      },
      {
        id: 'b',
        label: 'Cambiar `npm ci` por `npm install` en el `Jenkinsfile`',
        correct: false,
        hint: 'Se pondría verde, pero el lock del repo seguiría mal y cada build elegiría versiones por su cuenta.',
      },
      {
        id: 'c',
        label: 'Borrar `package-lock.json` del repo para que no moleste',
        correct: false,
        hint: '`npm ci` exige un lockfile: sin él falla igual.',
      },
      {
        id: 'd',
        label: 'Usar `npm ci --force` para saltarse la comprobación',
        correct: false,
        hint: '`--force` no se salta esta comprobación: sale el mismo error.',
      },
    ],
    explanation:
      'El `Jenkinsfile` estaba bien: faltaba commitear el lockfile. `npm ci` falla a propósito para que CI no instale algo distinto de lo que probaste.',
    review: { label: 'M7 · Node.js / npm', href: '/modulo/recetas-por-stack?focus=node' },
  },
  {
    id: 'postgres',
    job: 'api',
    title: 'La base de datos no responde',
    prompt: 'Integration levanta un Postgres y lanza una consulta. La consulta falla.',
    culprits: [
      'Error: Database is uninitialized and superuser password is not specified.',
      'You must specify POSTGRES_PASSWORD to a non-empty value for the',
      'superuser. For example, "-e POSTGRES_PASSWORD=password" on "docker run".',
    ],
    clues: [
      {
        match: 'is not running',
        hint: 'Es el síntoma: el contenedor ya estaba parado. ¿Por qué se paró? Sube.',
      },
      { match: 'docker exec', hint: 'Este comando falla, pero porque el contenedor ya no está.' },
      { match: 'docker logs', hint: 'Muy cerca: justo debajo está lo que dijo Postgres.' },
      {
        match: 'docker run',
        hint: 'Aquí arranca el contenedor. Mira qué contó Postgres después.',
      },
      {
        match: 'You may also use',
        hint: 'Es una alternativa que propone Postgres. El motivo está más arriba.',
      },
      {
        match: 'connections without a password',
        hint: 'Es una alternativa que propone Postgres. El motivo está más arriba.',
      },
      { match: 'trust', hint: 'Es la documentación. El motivo está más arriba.' },
    ],
    found: 'Postgres se apagó nada más arrancar: la imagen exige una contraseña.',
    fixPrompt: '¿Qué cambias en `withRun`?',
    fixes: [
      { id: 'a', label: "`withRun('-e POSTGRES_PASSWORD=test')`", correct: true },
      {
        id: 'b',
        label: 'Subir el `sleep` de 5 a 20 segundos para darle tiempo',
        correct: false,
        hint: 'No va lento: está parado. Esperar más no lo levanta.',
      },
      {
        id: 'c',
        label: "`withRun('-p 5432:5432')`",
        correct: false,
        hint: 'Publicar el puerto no ayuda: el contenedor se apaga antes de escuchar.',
      },
      {
        id: 'd',
        label: "`withRun('-e POSTGRES_USER=test')`",
        correct: false,
        hint: 'Cambia el usuario; sigue faltando lo que pide el mensaje.',
      },
    ],
    explanation:
      '`is not running` era la consecuencia. La causa estaba en `docker logs`: cuando un servicio no responde, lee primero su propio log.',
    review: { label: 'M9 · Postgres para tests', href: '/modulo/mapa-migracion?focus=mapa-migracion' },
  },
  {
    id: 'when',
    job: 'app',
    title: 'Deploy no encuentra el paquete',
    prompt: 'Deploy está en rojo, aunque su comando es correcto.',
    culprits: ['Stage "Package" skipped due to when conditional'],
    clues: [
      {
        match: 'app.tgz: Cannot open',
        hint: 'Es el síntoma: falta `app.tgz`. ¿Qué stage tenía que crearlo?',
      },
      { match: 'tar -xzf', hint: 'El comando está bien; le falta el fichero. ¿Quién lo crea?' },
      { match: 'tar', hint: 'Repite el mismo síntoma: `tar` no pudo leer el fichero.' },
      { match: '{ (Package)', hint: 'Muy cerca: mira qué pasó dentro de este stage.' },
      {
        match: 'refs/remotes/origin/main',
        hint: 'Buen dato: el commit es de `main`. Entonces, ¿qué no cuadra más abajo?',
      },
    ],
    found: 'Package no se ejecutó, así que nadie creó `app.tgz`. Un stage saltado no se pinta de rojo.',
    fixPrompt:
      'El `Jenkinsfile` dice `when { branch \'main\' }` y el commit es de `main`. El job es un Pipeline normal, no un Multibranch. ¿Qué cambias?',
    fixes: [
      { id: 'a', label: 'Pasar el job a Multibranch Pipeline', correct: true },
      {
        id: 'b',
        label: "`when { branch 'origin/main' }`",
        correct: false,
        hint: 'En un job normal `branch` no tiene rama que comparar: se salta igual.',
      },
      {
        id: 'c',
        label: "`when { branch pattern: '.*main', comparator: 'REGEXP' }`",
        correct: false,
        hint: 'El patrón da igual: fuera de Multibranch no hay `BRANCH_NAME` y se salta.',
      },
      {
        id: 'd',
        label: 'Quitar el `when` del stage Package',
        correct: false,
        hint: 'Se pondría verde, pero empaquetarías cualquier rama, no solo `main`.',
      },
    ],
    explanation:
      '`branch` compara con `BRANCH_NAME`, que solo existe en Multibranch. El `Jenkinsfile` no cambia. Si no puedes migrar el job, sirve `expression { env.GIT_BRANCH == \'origin/main\' }`.',
    review: {
      label: 'M2 · Directivas',
      href: '/modulo/declarative-jenkinsfile?focus=directives',
    },
  },
  {
    id: 'pipe',
    job: 'web-build',
    title: 'Archive no tiene nada que guardar',
    prompt: 'Build está en verde. Archive, en rojo. No te fíes de los colores.',
    culprits: [
      'Error: Falta la variable API_URL',
      "if (!process.env.API_URL) throw new Error('Falta la variable API_URL')",
    ],
    clues: [
      {
        match: 'No artifacts found',
        hint: 'Es el síntoma: `dist` está vacío. ¿Quién tenía que llenarlo?',
      },
      { match: 'doesn’t match', hint: 'Es el síntoma: no hay `dist`. ¿Quién tenía que crearlo?' },
      { match: 'tee build.log', hint: 'Esto explica por qué Build salió verde, no por qué falta `dist`.' },
      { match: 'build.js:2', hint: 'Casi: es dónde falló. ¿Qué pasó en esa línea?' },
      { match: 'Archiving', hint: 'Archive hizo su trabajo. No había nada que archivar.' },
    ],
    found:
      'El build falló de verdad, pero Build salió verde: de `npm run build | tee build.log`, `sh` solo mira el final, `tee`.',
    fixPrompt: '¿Qué cambias para arreglar el build y que el próximo fallo salga en su sitio?',
    fixes: [
      {
        id: 'a',
        label: 'Definir `API_URL` en `environment` y usar bash con `set -eo pipefail`',
        correct: true,
      },
      {
        id: 'b',
        label: 'Usar bash con `set -eo pipefail`, sin tocar nada más del `Jenkinsfile`',
        correct: false,
        hint: 'Buena mitad: ahora fallaría Build, en su sitio. Pero `API_URL` sigue sin existir.',
      },
      {
        id: 'c',
        label: "`archiveArtifacts artifacts: 'dist/**', allowEmptyArchive: true`",
        correct: false,
        hint: 'Se pondría verde sin entregar nada: escondes el fallo todavía más.',
      },
      {
        id: 'd',
        label: "`archiveArtifacts '**/dist/*'`",
        correct: false,
        hint: 'La ruta no era el problema: `dist` no llegó a crearse.',
      },
    ],
    explanation:
      'Con `API_URL` el build genera `dist`. Con `pipefail`, un fallo a la izquierda del pipe tumba el stage correcto. El stage rojo no siempre es el culpable.',
    review: { label: 'M8 · Pitfalls', href: '/modulo/debugging-afinado?focus=pitfalls' },
  },
]

export const BUILD_CASES: BuildCase[] = CASES.map((item, index) => ({
  ...item,
  number: index + 1,
  brokenLog: FILES[`./${item.id}/roto.txt`],
  fixedLog: FILES[`./${item.id}/arreglado.txt`],
  brokenJenkinsfile: FILES[`./${item.id}/roto.jenkinsfile`].trimEnd(),
  fixedJenkinsfile: FILES[`./${item.id}/arreglado.jenkinsfile`].trimEnd(),
}))
