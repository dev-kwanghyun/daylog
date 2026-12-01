import type { AlgoState, RunResult } from './algo'

export interface Settings {
  leaveTime: string
  gitRoots: string[]
}

export type ActivitySource = 'claude-code' | 'git' | 'chrome' | 'terminal'

export interface Activity {
  time: string
  source: ActivitySource
  title: string
  group?: string
  path?: string
  text?: string
  links?: string[]
  tools?: string[]
  files?: string[]
}

export interface Report {
  date: string
  activities: Activity[]
  errors: { source: ActivitySource; message: string }[]
}

export interface Summary {
  text: string | null
  error?: string
  cached?: boolean
}

export interface DaylogApi {
  getSettings: () => Promise<Settings>
  getReport: () => Promise<Report>
  summarize: (report: Report, force?: boolean) => Promise<Summary>
  algoLoad: () => Promise<AlgoState>
  algoSaveCode: (id: string, code: string) => Promise<void>
  algoRun: (id: string, code: string) => Promise<{ result: RunResult; state: AlgoState }>
}
