import { describe, expect, it } from 'vitest'
import type { Activity } from '../shared/types'
import { buildReport } from './report'

const act = (time: string, title: string): Activity => ({ time, source: 'claude-code', title })

describe('buildReport', () => {
  it('수집 결과를 합쳐 시간순으로 정렬하고 날짜를 붙인다', async () => {
    const report = await buildReport(new Date(2026, 11, 1, 17, 55), [
      ['claude-code', async () => [act('2026-12-01T05:00:00.000Z', 'b')]],
      ['git', async () => [act('2026-12-01T01:00:00.000Z', 'a')]],
    ])
    expect(report.date).toBe('2026-12-01')
    expect(report.activities.map((a) => a.title)).toEqual(['a', 'b'])
    expect(report.errors).toEqual([])
  })

  it('실패한 수집기는 errors에 담고 나머지는 살린다', async () => {
    const report = await buildReport(new Date(2026, 11, 1), [
      ['chrome', async () => Promise.reject(new Error('잠긴 DB'))],
      ['claude-code', async () => [act('2026-12-01T01:00:00.000Z', 'a')]],
    ])
    expect(report.activities).toHaveLength(1)
    expect(report.errors).toEqual([{ source: 'chrome', message: '잠긴 DB' }])
  })

  it('뒤 수집기는 앞 수집기 결과를 받는다', async () => {
    const seen: string[] = []
    await buildReport(new Date(2026, 11, 1), [
      ['claude-code', async () => [{ ...act('2026-12-01T01:00:00.000Z', 'a'), path: '/repo' }]],
      ['git', async (_, before) => (seen.push(...before.map((a) => a.path ?? '')), [])],
    ])
    expect(seen).toEqual(['/repo'])
  })
})
