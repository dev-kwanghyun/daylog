import type { Report, Summary } from '../../shared/types'
import { askClaude } from './claude'
import { buildPrompt, SYSTEM_PROMPT } from './prompt'

type Ask = (input: string, system: string) => Promise<string>

let cache: { key: string; text: string } | null = null

const keyOf = (report: Report, input: string) => `${report.date}\n${input}`

export async function summarize(report: Report, ask: Ask = askClaude, force = false): Promise<Summary> {
  const hasActivity = report.activities.some((a) => a.source === 'git' || a.source === 'claude-code')
  if (!hasActivity) return { text: null, error: '정리할 기록이 아직 없어요.' }

  const input = buildPrompt(report)
  const key = keyOf(report, input)
  if (!force && cache?.key === key) return { text: cache.text, cached: true }

  try {
    const text = await ask(input, SYSTEM_PROMPT)
    cache = { key, text }
    return { text }
  } catch (e) {
    return { text: null, error: e instanceof Error ? e.message : String(e) }
  }
}

export function clearSummaryCache() {
  cache = null
}
