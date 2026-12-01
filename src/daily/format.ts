import type { Report } from '@shared/types'
import { summarizeWork, type WorkItem } from './tasks'

const MAX_DETAILS = 3

const hhmm = (iso: string) =>
  new Date(iso).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', hour12: false })

const range = (start: string, end: string) => {
  const a = hhmm(start)
  const b = hhmm(end)
  return a === b ? a : `${a} ~ ${b}`
}

function dateLine(ymd: string) {
  const [y, m, d] = ymd.split('-').map(Number)
  const weekday = new Date(y, m - 1, d).toLocaleDateString('ko-KR', { weekday: 'short' })
  return `${ymd} (${weekday})`
}

export function itemLine(item: WorkItem): string {
  if (item.kind === 'commit') return `- ${item.label} (커밋)`
  const shown = item.details.slice(0, MAX_DETAILS)
  const rest = item.details.length - shown.length
  const details = shown.length ? `: ${shown.join(', ')}${rest > 0 ? ` 외 ${rest}개` : ''}` : ''
  return `- ${item.label}${details}`
}

export function formatDailyReport(report: Report): string {
  const out = [`[일일 업무 보고] ${dateLine(report.date)}`, '']
  const work = summarizeWork(report.activities).filter((p) => p.items.length > 0)
  if (work.length === 0) out.push('정리할 작업 기록이 없습니다.')
  for (const p of work) {
    out.push(`■ ${p.project} (${range(p.start, p.end)})`, ...p.items.map(itemLine), '')
  }
  return out.join('\n').trimEnd() + '\n'
}
