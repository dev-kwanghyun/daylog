import type { Activity } from '@shared/types'

export interface WorkItem {
  label: string
  details: string[]
  start: string
  end: string
  count: number
  kind: 'commit' | 'task'
}

export interface ProjectWork {
  project: string
  start: string
  end: string
  items: WorkItem[]
  chatter: number
}

const isFigmaTool = (t: string) => /figma/i.test(t)
const isSheetTool = (t: string) => /google_sheets|spreadsheet/i.test(t)
const isFigmaLink = (l: string) => /figma\.com\/(design|file|proto|board)\//.test(l)
const isSheetLink = (l: string) => /docs\.google\.com\/spreadsheets/.test(l)
const isDocLink = (l: string) => /docs\.google\.com\/document/.test(l)
const isLocalFile = (l: string) => l.startsWith('file://')

export function figmaName(link: string): string | null {
  const m = link.match(/figma\.com\/(?:design|file|proto|board)\/[^/]+\/([^?#]+)/)
  if (!m) return null
  return tidyName(m[1])
}

export function localFileName(link: string): string | null {
  const last = link.split(/[?#]/)[0].split('/').pop()
  if (!last) return null
  return tidyName(last.replace(/\.[a-z0-9]+$/i, ''))
}

function tidyName(raw: string): string {
  let name: string
  try {
    name = decodeURIComponent(raw)
  } catch {
    name = raw
  }
  return name
    .normalize('NFC')
    .replace(/\p{Extended_Pictographic}/gu, '')
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

const fileBase = (p: string) => p.split('/').pop() ?? p

interface Clues {
  text: string
  tools: string[]
  links: string[]
  files: string[]
  figma: boolean
  sheet: boolean
}

interface Rule {
  label: string
  test: (c: Clues) => boolean
  details?: (c: Clues) => string[]
  replaces?: string[]
}

const figmaDetails = (c: Clues) =>
  c.links
    .filter(isFigmaLink)
    .map(figmaName)
    .filter((n): n is string => !!n)

const FIGMA_CHECK = '피그마 디자인 확인'
const SHEET_CHECK = '구글 시트 확인'

export const RULES: Rule[] = [
  {
    label: '구글 시트 요청건 ↔ 피그마 반영 비교',
    test: (c) => c.figma && c.sheet,
    details: figmaDetails,
    replaces: ['피그마 ↔ 코드 비교', FIGMA_CHECK, SHEET_CHECK],
  },
  {
    label: '피그마 ↔ 코드 비교',
    test: (c) => c.figma && (/비교|맞는지|다른\s?곳|차이|반영/.test(c.text) || c.files.length > 0),
    details: figmaDetails,
    replaces: [FIGMA_CHECK],
  },
  { label: FIGMA_CHECK, test: (c) => c.figma, details: figmaDetails },
  { label: SHEET_CHECK, test: (c) => c.sheet },
  { label: '구글 문서 확인', test: (c) => c.links.some(isDocLink) },
  {
    label: '문서 검토',
    test: (c) => c.links.some(isLocalFile),
    details: (c) =>
      c.links
        .filter(isLocalFile)
        .map(localFileName)
        .filter((n): n is string => !!n),
  },
  { label: 'API 연동', test: (c) => /\bapi\b|엔드포인트|앤드포인트|명세/i.test(c.text) },
  { label: '문구 수정', test: (c) => /문구|워딩|카피|텍스트\s?수정/.test(c.text) },
  { label: '권한 처리', test: (c) => /권한|permission/i.test(c.text) },
  { label: '팝업·토스트 처리', test: (c) => /팝업|토스트|모달|toast|popup/i.test(c.text) },
  { label: '테스트 케이스 정리', test: (c) => /테스트\s?케이스|더미\s?데이터|test\s?case/i.test(c.text) },
  { label: '버그 수정', test: (c) => /버그|에러|오류|안\s?돼|안\s?나와|깨져|bug|error/i.test(c.text) },
  { label: '변경 롤백', test: (c) => /롤백|되돌려|원복|rollback|revert/i.test(c.text) },
  { label: '디자인·UI 개선', test: (c) => /디자인|예쁘게|레이아웃|스타일|ui\b/i.test(c.text) },
  { label: '코드 리뷰', test: (c) => /리뷰|review/i.test(c.text) },
  { label: '배포', test: (c) => /배포|deploy|릴리즈|release/i.test(c.text) },
]

const CODE_EDIT = '코드 수정'

export function classify(a: Activity): { label: string; details: string[] }[] {
  const tools = a.tools ?? []
  const links = a.links ?? []
  const clues: Clues = {
    text: a.text ?? a.title,
    tools,
    links,
    files: a.files ?? [],
    figma: tools.some(isFigmaTool) || links.some(isFigmaLink) || /피그마|figma/i.test(a.text ?? a.title),
    sheet: tools.some(isSheetTool) || links.some(isSheetLink),
  }
  const skipped = new Set<string>()
  const found: { label: string; details: string[] }[] = []
  for (const rule of RULES) {
    if (skipped.has(rule.label) || !rule.test(clues)) continue
    found.push({ label: rule.label, details: rule.details?.(clues) ?? [] })
    rule.replaces?.forEach((l) => skipped.add(l))
  }
  const files = clues.files.map(fileBase)
  if (files.length > 0) {
    if (found.length === 0) found.push({ label: CODE_EDIT, details: files })
    else found[0].details.push(...files)
  }
  return found
}

const later = (a: string, b: string) => (a > b ? a : b)
const earlier = (a: string, b: string) => (a < b ? a : b)

export function summarizeWork(activities: Activity[]): ProjectWork[] {
  const projects = new Map<string, ProjectWork>()
  const projectOf = (a: Activity) => {
    const name = a.group ?? '기타'
    let p = projects.get(name)
    if (!p) {
      p = { project: name, start: a.time, end: a.time, items: [], chatter: 0 }
      projects.set(name, p)
    }
    p.start = earlier(p.start, a.time)
    p.end = later(p.end, a.time)
    return p
  }

  for (const a of [...activities].sort((x, y) => x.time.localeCompare(y.time))) {
    if (a.source === 'git') {
      projectOf(a).items.push({ label: a.title, details: [], start: a.time, end: a.time, count: 1, kind: 'commit' })
      continue
    }
    if (a.source !== 'claude-code') continue
    const p = projectOf(a)
    const tags = classify(a)
    if (tags.length === 0) {
      p.chatter++
      continue
    }
    for (const { label, details } of tags) {
      const item = p.items.find((i) => i.kind === 'task' && i.label === label)
      if (item) {
        item.end = later(item.end, a.time)
        item.count++
        item.details = [...new Set([...item.details, ...details])]
      } else {
        p.items.push({ label, details: [...new Set(details)], start: a.time, end: a.time, count: 1, kind: 'task' })
      }
    }
  }

  const list = [...projects.values()]
  for (const p of list) {
    p.items.sort((x, y) => (x.kind === y.kind ? x.start.localeCompare(y.start) : x.kind === 'commit' ? -1 : 1))
  }
  return list.sort((a, b) =>
    a.project === '기타' ? 1 : b.project === '기타' ? -1 : b.items.length + b.chatter - (a.items.length + a.chatter),
  )
}
