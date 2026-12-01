export type Difficulty = '쉬움' | '보통' | '어려움'

export type Compare = 'exact' | 'unordered' | 'groups'

export interface TestCase {
  args: unknown[]
  expected: unknown
}

export interface Problem {
  id: string
  title: string
  difficulty: Difficulty
  tags: string[]
  description: string
  constraints?: string[]
  fnName: string
  starter: string
  solution: string
  tests: TestCase[]
  compare?: Compare
}

export interface CaseResult {
  pass: boolean
  args: unknown[]
  expected: unknown
  actual?: unknown
  error?: string
  logs: string[]
  ms: number
}

export interface RunResult {
  compileError?: string
  cases: CaseResult[]
  passed: number
}

export interface AlgoState {
  code: Record<string, string>
  solved: Record<string, string>
}
