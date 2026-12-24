const KEYWORDS = new Set([
  'pipeline',
  'agent',
  'stages',
  'stage',
  'steps',
  'post',
  'always',
  'success',
  'failure',
  'unstable',
  'changed',
  'options',
  'environment',
  'parameters',
  'triggers',
  'tools',
  'when',
  'parallel',
  'matrix',
  'axes',
  'axis',
  'excludes',
  'script',
  'input',
  'docker',
  'label',
  'node',
  'any',
  'none',
  'true',
  'false',
])

const DIRECTIVES = new Set([
  'timeout',
  'buildDiscarder',
  'logRotator',
  'disableConcurrentBuilds',
  'skipStagesAfterUnstable',
  'withCredentials',
  'credentials',
  'cleanWs',
  'junit',
  'archiveArtifacts',
  'stash',
  'unstash',
  'failFast',
  'changeRequest',
  'branch',
  'expression',
  'string',
  'usernamePassword',
  'sshUserPrivateKey',
  'file',
])

export type HighlightToken = {
  text: string
  className?: string
}

export function highlightJenkinsfile(line: string): HighlightToken[] {
  const tokens: HighlightToken[] = []
  const pattern =
    /(\/\/.*$)|('(?:\\'|[^'])*'|"(?:\\"|[^"])*")|(\b[A-Za-z_][A-Za-z0-9_]*\b)|(\s+|.)/g

  for (const match of line.matchAll(pattern)) {
    const text = match[0]
    if (match[1]) {
      tokens.push({ text, className: 'jenkins-token-comment' })
    } else if (match[2]) {
      tokens.push({ text, className: 'jenkins-token-string' })
    } else if (match[3]) {
      if (KEYWORDS.has(text)) {
        tokens.push({ text, className: 'jenkins-token-keyword' })
      } else if (DIRECTIVES.has(text)) {
        tokens.push({ text, className: 'jenkins-token-directive' })
      } else if (line.includes(`${text}(`) || line.includes(`${text} (`)) {
        tokens.push({ text, className: 'jenkins-token-fn' })
      } else {
        tokens.push({ text })
      }
    } else {
      tokens.push({ text })
    }
  }

  return tokens
}
