import type { SearchHit } from '../types/curriculum'
import { BUILD_CASES } from './cases'
import { MODULES } from './modules'

const DIRECTIVES: SearchHit[] = [
  {
    id: 'dir-when',
    kind: 'directive',
    title: 'when',
    subtitle: 'Salta un stage según expresión; branch y PR, solo en Multibranch',
    href: '/modulo/declarative-jenkinsfile?focus=directives',
    keywords: ['when', 'branch', 'changeRequest', 'condicion'],
  },
  {
    id: 'dir-post',
    kind: 'directive',
    title: 'post',
    subtitle: 'always / success / failure al cerrar stage o pipeline',
    href: '/modulo/declarative-jenkinsfile?focus=directives',
    keywords: ['post', 'always', 'junit', 'cleanup'],
  },
  {
    id: 'dir-parallel',
    kind: 'directive',
    title: 'parallel',
    subtitle: 'Stages hermanos en paralelo con failFast',
    href: '/modulo/velocidad-parallel-matrix?focus=parallel',
    keywords: ['parallel', 'failFast', 'velocidad'],
  },
  {
    id: 'dir-matrix',
    kind: 'directive',
    title: 'matrix',
    subtitle: 'Ejes de versiones o SO en celdas',
    href: '/modulo/velocidad-parallel-matrix?focus=matrix',
    keywords: ['matrix', 'axes', 'axis', 'excludes'],
  },
  {
    id: 'dir-withcredentials',
    kind: 'directive',
    title: 'withCredentials',
    subtitle: 'Inyecta secretos enmascarados en un bloque',
    href: '/modulo/credenciales-secretos?focus=withcredentials',
    keywords: ['withCredentials', 'credentials', 'secret', 'token'],
  },
  {
    id: 'dir-options',
    kind: 'directive',
    title: 'options',
    subtitle: 'timeout, logRotator, disableConcurrentBuilds',
    href: '/modulo/declarative-jenkinsfile?focus=directives',
    keywords: ['options', 'timeout', 'timestamps'],
  },
  {
    id: 'dir-logrotator',
    kind: 'directive',
    title: 'logRotator',
    subtitle: 'Recorta historial y artefactos',
    href: '/modulo/debugging-afinado?focus=hygiene',
    keywords: ['logRotator', 'buildDiscarder', 'disco'],
  },
  {
    id: 'dir-cleanws',
    kind: 'directive',
    title: 'cleanWs',
    subtitle: 'Limpia el workspace al terminar',
    href: '/modulo/debugging-afinado?focus=hygiene',
    keywords: ['cleanWs', 'workspace', 'higiene'],
  },
  {
    id: 'dir-agent',
    kind: 'directive',
    title: 'agent',
    subtitle: 'Dónde corre el Pipeline: label, docker, none',
    href: '/modulo/arquitectura-agents?focus=docker-agents',
    keywords: ['agent', 'label', 'docker', 'any'],
  },
  {
    id: 'dir-environment',
    kind: 'directive',
    title: 'environment',
    subtitle: 'Variables de entorno del Pipeline',
    href: '/modulo/declarative-jenkinsfile?focus=anatomy',
    keywords: ['environment', 'env', 'CI'],
  },
  {
    id: 'dir-parameters',
    kind: 'directive',
    title: 'parameters',
    subtitle: 'Build with Parameters',
    href: '/modulo/declarative-jenkinsfile?focus=directives',
    keywords: ['parameters', 'choice', 'booleanParam'],
  },
  {
    id: 'dir-triggers',
    kind: 'directive',
    title: 'triggers',
    subtitle: 'cron y pollSCM; prefiere webhook en Multibranch',
    href: '/modulo/multibranch-prs-webhooks?focus=dupes',
    keywords: ['triggers', 'cron', 'pollSCM', 'webhook'],
  },
  {
    id: 'dir-stash',
    kind: 'directive',
    title: 'stash / unstash',
    subtitle: 'Pasa ficheros entre stages del mismo build',
    href: '/modulo/velocidad-parallel-matrix?focus=cache-concurrency',
    keywords: ['stash', 'unstash', 'artefacto'],
  },
  {
    id: 'dir-library',
    kind: 'directive',
    title: '@Library',
    subtitle: 'Carga una Shared Library versionada',
    href: '/modulo/shared-libraries?focus=consume',
    keywords: ['Library', 'shared', 'vars', 'src'],
  },
]

const TIPS: SearchHit[] = [
  {
    id: 'tip-controller',
    kind: 'tip',
    title: 'Controller con 0 executors',
    subtitle: 'Los builds pesados van a agents, nunca al controller',
    href: '/modulo/arquitectura-agents?focus=never-controller',
    keywords: ['controller', 'executors', 'agent any'],
  },
  {
    id: 'tip-replay',
    kind: 'tip',
    title: 'Replay no es Git',
    subtitle: 'Prueba en UI, guarda en el Jenkinsfile',
    href: '/modulo/debugging-afinado?focus=replay',
    keywords: ['Replay', 'debug', 'snippet'],
  },
  {
    id: 'tip-masking',
    kind: 'tip',
    title: 'Masking no cubre un secreto transformado',
    subtitle: 'Cortado, invertido o en hex sale en claro',
    href: '/modulo/credenciales-secretos?focus=scope',
    keywords: ['masking', 'echo', 'base64', 'rev', 'cut', 'secreto'],
  },
  {
    id: 'tip-dupes',
    kind: 'tip',
    title: 'Builds duplicados',
    subtitle: 'La rama y su PR se construyen por separado',
    href: '/modulo/multibranch-prs-webhooks?focus=dupes',
    keywords: ['webhook', 'pollSCM', 'duplicado', 'PR', 'Discover branches'],
  },
  {
    id: 'tip-npm-ci',
    kind: 'tip',
    title: 'npm ci en CI',
    subtitle: 'Install reproducible con lockfile',
    href: '/modulo/recetas-por-stack?focus=node',
    keywords: ['npm ci', 'lockfile', 'node'],
  },
]

const RECIPES: SearchHit[] = [
  {
    id: 'recipe-node',
    kind: 'recipe',
    title: 'Receta Node.js / npm',
    subtitle: 'Adaptada del tutorial oficial npm',
    href: '/modulo/recetas-por-stack?focus=node',
    keywords: ['node', 'npm', 'react', 'tutorial'],
  },
  {
    id: 'recipe-python',
    kind: 'recipe',
    title: 'Receta Python',
    subtitle: 'pytest, stash y PyInstaller',
    href: '/modulo/recetas-por-stack?focus=python',
    keywords: ['python', 'pytest', 'pyinstaller'],
  },
  {
    id: 'recipe-maven',
    kind: 'recipe',
    title: 'Receta Java / Maven',
    subtitle: 'mvn -B, junit y skipStagesAfterUnstable',
    href: '/modulo/recetas-por-stack?focus=maven',
    keywords: ['java', 'maven', 'junit'],
  },
  {
    id: 'recipe-docker',
    kind: 'recipe',
    title: 'Receta Docker build & push',
    subtitle: 'Tag inmutable y withCredentials',
    href: '/modulo/recetas-por-stack?focus=docker',
    keywords: ['docker', 'push', 'registry'],
  },
]

const MODULE_HITS: SearchHit[] = MODULES.map((module) => ({
  id: `mod-${module.id}`,
  kind: 'module',
  title: `M${module.number}. ${module.shortTitle}`,
  subtitle: module.title,
  href: `/modulo/${module.slug}`,
  keywords: [module.slug, module.title, ...module.tags],
}))

const CASE_HITS: SearchHit[] = BUILD_CASES.map((item) => ({
  id: `case-${item.id}`,
  kind: 'case',
  title: `Caso ${item.number}. ${item.title}`,
  subtitle: 'Rompe y arregla: lee el log y arregla el build',
  href: `/rompe-y-arregla/${item.id}`,
  keywords: ['rompe', 'arregla', 'log', 'build', 'rojo', 'debug', item.job],
}))

export const SEARCH_INDEX: SearchHit[] = [
  ...MODULE_HITS,
  ...DIRECTIVES,
  ...TIPS,
  ...RECIPES,
  ...CASE_HITS,
]
