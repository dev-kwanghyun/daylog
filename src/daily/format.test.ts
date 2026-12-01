import { describe, expect, it } from 'vitest'
import type { Activity, Report } from '@shared/types'
import { formatDailyReport } from './format'

const at = (h: number, m: number) => new Date(2026, 11, 1, h, m).toISOString()
const prompt = (h: number, m: number, text: string, extra: Partial<Activity> = {}): Activity => ({
  time: at(h, m),
  source: 'claude-code',
  title: text,
  text,
  group: 'soho',
  ...extra,
})
const report = (activities: Activity[]): Report => ({ date: '2026-12-01', activities, errors: [] })

describe('formatDailyReport (규칙 기반)', () => {
  it('대화 원문 대신 작업 이름과 대상을 쓴다', () => {
    const text = formatDailyReport(
      report([
        prompt(10, 14, '응 작업 시작해줘', { files: ['/r/a.ts', '/r/b.ts', '/r/c.ts', '/r/d.ts'] }),
        prompt(10, 44, '1614 1615 문구도 처리해줘'),
        { time: at(11, 2), source: 'git', title: 'AI 전화 문구 수정', group: 'soho' },
        prompt(13, 0, '확인해볼래?', { group: 'daylog' }),
      ]),
    )
    expect(text).toBe(
      [
        '[일일 업무 보고] 2026-12-01 (화)',
        '',
        '■ soho (10:14 ~ 11:02)',
        '- AI 전화 문구 수정 (커밋)',
        '- 코드 수정: a.ts, b.ts, c.ts 외 1개',
        '- 문구 수정',
        '',
      ].join('\n'),
    )
  })

  it('작업이 없으면 알려 준다', () => {
    expect(formatDailyReport(report([]))).toContain('정리할 작업 기록이 없습니다.')
  })
})
