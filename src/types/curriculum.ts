export type ModuleId =
  | 'm1'
  | 'm2'
  | 'm3'
  | 'm4'
  | 'm5'
  | 'm6'
  | 'm7'
  | 'm8'
  | 'm9'

export type StackId = 'generic' | 'node' | 'python' | 'maven' | 'docker'

export type PlaygroundToggleId =
  | 'dockerAgent'
  | 'timeout'
  | 'logRotator'
  | 'withCredentials'
  | 'parallel'
  | 'when'
  | 'cleanWs'

export type PlaygroundToggles = Record<PlaygroundToggleId, boolean>

export type Summary30s = {
  solves: string
  when: string
  typicalError: string
}

export type ContentBlock = {
  id: string
  title: string
  bullets: string[]
  code?: string
  note?: string
}

export type PlaygroundConfig = {
  stack: StackId
  defaultToggles: PlaygroundToggles
  availableToggles: PlaygroundToggleId[]
  allowStackSwitch?: boolean
}

export type ChallengeChoice = { id: string; label: string } & (
  | { correct: true }
  | { correct: false; hint: string }
)

export type Challenge = {
  id: string
  kind: 'fix' | 'decision'
  title: string
  prompt: string
  brokenJenkinsfile?: string
  choices: ChallengeChoice[]
  explanation: string
}

export type ChecklistItem = {
  id: string
  label: string
}

export type MigrationRow = {
  id: string
  yamlConcept: string
  yamlExample: string
  jenkinsPattern: string
  note: string
}

export type CurriculumModule = {
  id: ModuleId
  number: number
  slug: string
  title: string
  shortTitle: string
  minutes: number
  tags: string[]
  summary: Summary30s
  blocks: ContentBlock[]
  playground: PlaygroundConfig
  challenges: Challenge[]
  checklist: ChecklistItem[]
  migration?: MigrationRow[]
}

export type BuildCaseFix = { id: string; label: string } & (
  | { correct: true }
  | { correct: false; hint: string }
)

export type BuildCase = {
  id: string
  number: number
  job: string
  title: string
  prompt: string
  /** Texto de las líneas del log que cuentan como culpables. */
  culprits: string[]
  /** Pistas para líneas concretas; `match` es un trozo de la línea. */
  clues: { match: string; hint: string }[]
  found: string
  fixPrompt: string
  fixes: BuildCaseFix[]
  explanation: string
  review: { label: string; href: string }
  brokenLog: string
  fixedLog: string
  brokenJenkinsfile: string
  fixedJenkinsfile: string
}

export type SearchKind = 'module' | 'directive' | 'tip' | 'recipe' | 'case'

export type SearchHit = {
  id: string
  kind: SearchKind
  title: string
  subtitle: string
  href: string
  keywords: string[]
}

export type JenkinsfileLine = {
  text: string
  note?: string
}

export type BuiltJenkinsfile = {
  source: string
  lines: JenkinsfileLine[]
}
