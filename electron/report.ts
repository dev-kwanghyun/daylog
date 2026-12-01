import type { Activity, ActivitySource, Report, Settings } from '../shared/types'
import { collectClaudeCode } from './collectors/claudeCode'
import { collectGit } from './collectors/git'
import { type Day, dayOf } from './collectors/types'

export type StepCollector = (day: Day, before: Activity[]) => Promise<Activity[]>

export function defaultCollectors(settings: Settings): [ActivitySource, StepCollector][] {
  return [
    ['claude-code', (day) => collectClaudeCode(day)],
    [
      'git',
      (day, before) => {
        const dirs = [...new Set(before.map((a) => a.path).filter((p): p is string => !!p))]
        return collectGit(day, settings.gitRoots, dirs)
      },
    ],
  ]
}

const ymd = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

export async function buildReport(now: Date, list: [ActivitySource, StepCollector][]): Promise<Report> {
  const day = dayOf(now)
  const report: Report = { date: ymd(day.start), activities: [], errors: [] }
  for (const [source, collect] of list) {
    try {
      report.activities.push(...(await collect(day, report.activities)))
    } catch (e) {
      report.errors.push({ source, message: e instanceof Error ? e.message : String(e) })
    }
  }
  report.activities.sort((a, b) => a.time.localeCompare(b.time))
  return report
}
