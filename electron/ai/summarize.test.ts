import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Activity, Report } from '../../shared/types'
import { buildPrompt, describeLink } from './prompt'
import { clearSummaryCache, summarize } from './summarize'

const at = (h: number, m: number) => new Date(2026, 11, 1, h, m).toISOString()
const report = (activities: Activity[]): Report => ({ date: '2026-12-01', activities, errors: [] })
const figma =
  'https://www.figma.com/design/KEY123/%EC%9A%B0%EB%A6%AC%EA%B0%80%EA%B2%8C-UI%EA%B7%9C%EA%B2%A9%EC%84%9C?node-id=1-2'

describe('describeLink', () => {
  it('키와 쿼리는 버리고 종류와 이름만 남긴다', () => {
    expect(describeLink(figma)).toBe('피그마: 우리가게 UI규격서')
    expect(describeLink('https://docs.google.com/spreadsheets/d/abc/edit#gid=1')).toBe('구글 시트')
    expect(describeLink('file:///Users/me/API%20%EB%AA%85%EC%84%B8.html')).toBe('로컬 문서: API 명세.html')
    expect(describeLink('https://example.com/a?token=secret')).toBe('링크: example.com')
  })
})

describe('buildPrompt', () => {
  it('프로젝트별로 커밋과 요청을 쓰고, 링크 원문 대신 설명을 붙인다', () => {
    const text = buildPrompt(
      report([
        {
          time: at(10, 46),
          source: 'claude-code',
          title: '',
          text: `${figma} 이 규격서에 문구 있을까?`,
          links: [figma],
          tools: ['mcp__figma__use_figma', 'mcp__figma__use_figma', 'Edit'],
          files: ['/repo/src/a.ts'],
          group: 'soho',
        },
        { time: at(11, 2), source: 'git', title: '문구 수정', group: 'soho' },
        { time: at(12, 0), source: 'chrome', title: '검색', group: 'soho' },
      ]),
    )
    expect(text).toContain('날짜: 2026-12-01 (화)')
    expect(text).toContain('## 프로젝트: soho (10:46 ~ 11:02)')
    expect(text).toContain('- 11:02 문구 수정')
    expect(text).toContain('"[링크] 이 규격서에 문구 있을까?" (첨부: 피그마: 우리가게 UI규격서 / 도구: 피그마 조회 2회, 파일 수정 1회 / 수정 파일: a.ts)')
    expect(text).not.toContain('KEY123')
    expect(text).not.toContain('검색')
  })
})

describe('summarize', () => {
  beforeEach(clearSummaryCache)
  const r = report([{ time: at(10, 0), source: 'git', title: '커밋', group: 'p' }])

  it('같은 기록이면 AI를 다시 부르지 않는다', async () => {
    const ask = vi.fn(async () => '정리된 글')
    expect(await summarize(r, ask)).toEqual({ text: '정리된 글' })
    expect(await summarize(r, ask)).toEqual({ text: '정리된 글', cached: true })
    expect(ask).toHaveBeenCalledTimes(1)
    await summarize(r, ask, true)
    expect(ask).toHaveBeenCalledTimes(2)
  })

  it('실패하면 이유를 돌려준다', async () => {
    const ask = vi.fn(async () => Promise.reject(new Error('로그인 필요')))
    expect(await summarize(r, ask)).toEqual({ text: null, error: '로그인 필요' })
  })

  it('정리할 기록이 없으면 부르지 않는다', async () => {
    const ask = vi.fn(async () => 'x')
    expect((await summarize(report([]), ask)).text).toBeNull()
    expect(ask).not.toHaveBeenCalled()
  })
})
