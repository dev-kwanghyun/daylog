import { basename } from 'node:path'
import type { Activity, Report } from '../../shared/types'

const PROMPT_MAX = 300

export const SYSTEM_PROMPT = `너는 개발자의 하루 기록을 일일 업무 보고로 정리한다.
입력은 프로젝트별 git 커밋과, 개발자가 Claude Code에 입력한 요청(+그때 쓴 도구, 수정한 파일, 첨부 링크)이다.

규칙:
- 대화를 옮겨 적지 말고 "무슨 작업을 했는지"로 바꿔 쓴다. 이어지는 요청은 한 작업으로 합친다.
  예) 피그마 링크와 구글 시트를 같이 보며 반영 여부를 물음 → "구글 시트 규격 요청건 대비 피그마 2.8 반영 여부 비교"
- 대상이 드러나게 구체적으로 쓴다(화면, 기능, 문서, 파일 이름). 근거 없는 내용은 지어내지 않는다.
- 커밋 메시지는 그대로 믿되 비슷한 커밋은 묶는다.
- "확인해볼래?", "응 해줘" 같은 맞장구는 앞뒤 작업에 흡수시키고 따로 쓰지 않는다.
- 프로젝트마다 핵심 작업 2~6줄. 명사형 개조식(~ 작업, ~ 수정, ~ 확인, ~ 정리)으로 끝낸다.
- 인사말, 맺음말, 마크다운 굵게·제목·코드블록을 쓰지 않는다.

출력 형식(이 형식만 출력):
[일일 업무 보고] YYYY-MM-DD (요일)

■ 프로젝트 이름 (HH:MM ~ HH:MM)
- 작업
- 작업

■ 다음 프로젝트 ...`

const hhmm = (iso: string) =>
  new Date(iso).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', hour12: false })

function decode(s: string) {
  try {
    return decodeURIComponent(s).normalize('NFC')
  } catch {
    return s
  }
}

export function describeLink(link: string): string {
  const figma = link.match(/figma\.com\/(?:design|file|proto|board)\/[^/]+\/([^?#]+)/)
  if (figma) return `피그마: ${decode(figma[1]).replace(/[-_]+/g, ' ').trim()}`
  if (/docs\.google\.com\/spreadsheets/.test(link)) return '구글 시트'
  if (/docs\.google\.com\/document/.test(link)) return '구글 문서'
  if (/docs\.google\.com\/presentation/.test(link)) return '구글 슬라이드'
  if (link.startsWith('file://')) return `로컬 문서: ${decode(basename(link.split(/[?#]/)[0]))}`
  try {
    return `링크: ${new URL(link).hostname}`
  } catch {
    return '링크'
  }
}

function describeTools(tools: string[]): string {
  const counts = new Map<string, number>()
  for (const t of tools) {
    const name = /figma/i.test(t)
      ? '피그마 조회'
      : /google_sheets/i.test(t)
        ? '구글 시트 조회'
        : /^(Edit|MultiEdit|Write|NotebookEdit)$/.test(t)
          ? '파일 수정'
          : t === 'Bash'
            ? '명령 실행'
            : t === 'Read' || t === 'Grep' || t === 'Glob'
              ? '코드 읽기'
              : null
    if (name) counts.set(name, (counts.get(name) ?? 0) + 1)
  }
  return [...counts].map(([n, c]) => `${n} ${c}회`).join(', ')
}

function promptLine(a: Activity): string {
  const text = (a.text ?? a.title).replace(/(?:https?|file):\/\/\S+/g, '[링크]').slice(0, PROMPT_MAX)
  const extras = [
    a.links?.length ? `첨부: ${a.links.map(describeLink).join(', ')}` : '',
    a.tools?.length ? `도구: ${describeTools(a.tools)}` : '',
    a.files?.length ? `수정 파일: ${a.files.map((f) => basename(f)).join(', ')}` : '',
  ].filter(Boolean)
  return `- ${hhmm(a.time)} "${text}"${extras.length ? ` (${extras.join(' / ')})` : ''}`
}

export function buildPrompt(report: Report): string {
  const groups = new Map<string, Activity[]>()
  for (const a of report.activities) {
    if (a.source !== 'git' && a.source !== 'claude-code') continue
    const key = a.group ?? '기타'
    groups.set(key, [...(groups.get(key) ?? []), a])
  }
  const [y, m, d] = report.date.split('-').map(Number)
  const weekday = new Date(y, m - 1, d).toLocaleDateString('ko-KR', { weekday: 'short' })
  const out = [`날짜: ${report.date} (${weekday})`, '']
  for (const [project, items] of groups) {
    out.push(`## 프로젝트: ${project} (${hhmm(items[0].time)} ~ ${hhmm(items[items.length - 1].time)})`)
    const commits = items.filter((a) => a.source === 'git')
    const prompts = items.filter((a) => a.source === 'claude-code')
    if (commits.length) out.push('커밋:', ...commits.map((c) => `- ${hhmm(c.time)} ${c.title}`))
    if (prompts.length) out.push('Claude Code 요청:', ...prompts.map(promptLine))
    out.push('')
  }
  return out.join('\n')
}
