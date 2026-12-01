import { describe, expect, it } from 'vitest'
import type { Activity } from '@shared/types'
import { classify, figmaName, localFileName, summarizeWork } from './tasks'

const at = (h: number, m: number) => new Date(2026, 11, 1, h, m).toISOString()
const prompt = (h: number, m: number, text: string, extra: Partial<Activity> = {}): Activity => ({
  time: at(h, m),
  source: 'claude-code',
  title: text,
  text,
  group: 'soho',
  ...extra,
})

const FIGMA =
  'https://www.figma.com/design/1AhryDsRXYzFdBqftYjWMJ/%F0%9F%93%8C--%EB%B0%B0%ED%8F%AC%EC%9A%A9--26%EB%85%84_%EC%9A%B0%EB%A6%AC%EA%B0%80%EA%B2%8C%ED%8C%A8%ED%82%A4%EC%A7%80%EC%95%B1-UI%EA%B7%9C%EA%B2%A9%EC%84%9C?node-id=1'
const SHEET = 'https://docs.google.com/spreadsheets/d/abc/edit'
const labels = (a: Activity) => classify(a).map((t) => t.label)

describe('링크에서 이름 꺼내기', () => {
  it('피그마 파일 이름에서 이모지와 구분자를 정리한다', () => {
    expect(figmaName(FIGMA)).toBe('배포용 26년 우리가게패키지앱 UI규격서')
  })

  it('macOS 자모 분리 파일 이름도 붙여서 돌려준다', () => {
    const nfd = encodeURIComponent('AI전화 명의자 API'.normalize('NFD'))
    expect(localFileName(`file:///Users/me/${nfd}.html`)).toBe('AI전화 명의자 API')
  })
})

describe('classify', () => {
  it('시트와 피그마를 같이 보면 반영 비교 작업 하나로 본다', () => {
    const a = prompt(11, 35, `${SHEET} 이 시트 요청건이 피그마 2.8에 잘 반영됐는지 확인해줘`, {
      links: [SHEET],
      tools: ['mcp__figma-remote-mcp__use_figma', 'mcp__claude_ai_Google_Sheets__get_values'],
    })
    expect(classify(a)).toEqual([
      { label: '구글 시트 요청건 ↔ 피그마 반영 비교', details: [] },
    ])
  })

  it('피그마 링크만 있으면 디자인 확인, 파일 이름을 세부로', () => {
    const a = prompt(10, 46, `${FIGMA} 이 규격서에 저 안내문구가 있을까?`, { links: [FIGMA] })
    expect(classify(a)[0]).toEqual({ label: '피그마 디자인 확인', details: ['배포용 26년 우리가게패키지앱 UI규격서'] })
    expect(labels(a)).toContain('문구 수정')
  })

  it('규칙에 안 걸려도 파일을 고쳤으면 코드 수정', () => {
    const a = prompt(10, 14, '응 작업 시작해줘', { files: ['/repo/src/storePermission.ts', '/repo/src/index.tsx'] })
    expect(classify(a)).toEqual([{ label: '코드 수정', details: ['storePermission.ts', 'index.tsx'] }])
  })

  it('아무 단서도 없으면 빈 목록', () => {
    expect(classify(prompt(9, 0, '확인해볼래?'))).toEqual([])
  })
})

describe('summarizeWork', () => {
  it('프로젝트별로 커밋 먼저, 같은 작업은 합쳐서 시간 범위를 넓힌다', () => {
    const work = summarizeWork([
      prompt(10, 44, '1614 1615 문구도 처리해줘'),
      prompt(10, 50, '롤백해줘 저 문구관련된것만'),
      { time: at(11, 2), source: 'git', title: 'AI 전화 문구 수정', group: 'soho' },
      prompt(14, 2, '확인해볼래?'),
      prompt(15, 0, '디자인 예쁘게 해줘', { group: 'daylog' }),
    ])
    expect(work.map((p) => p.project)).toEqual(['soho', 'daylog'])
    const soho = work[0]
    expect(soho.items.map((i) => [i.kind, i.label, i.count])).toEqual([
      ['commit', 'AI 전화 문구 수정', 1],
      ['task', '문구 수정', 2],
      ['task', '변경 롤백', 1],
    ])
    expect(soho.items[1].start).toBe(at(10, 44))
    expect(soho.items[1].end).toBe(at(10, 50))
    expect(soho.chatter).toBe(1)
    expect(soho.start).toBe(at(10, 44))
    expect(soho.end).toBe(at(14, 2))
  })

  it('크롬·터미널 기록은 작업 목록에 넣지 않는다', () => {
    const work = summarizeWork([{ time: at(9, 0), source: 'chrome', title: 'x', group: 'p' }])
    expect(work).toEqual([])
  })
})
