import { chmodSync, mkdtempSync, mkdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { collectClaudeCode, parseTranscriptLine, TranscriptParser } from './claudeCode'
import { dayOf } from './types'

const day = dayOf(new Date(2026, 11, 1, 12))
const noon = new Date(2026, 11, 1, 12).toISOString()

const line = (over: Record<string, unknown>) =>
  JSON.stringify({
    type: 'user',
    timestamp: noon,
    cwd: '/Users/me/work/daylog',
    origin: { kind: 'human' },
    message: { role: 'user', content: '수집기 만들어 줘' },
    ...over,
  })

describe('parseTranscriptLine', () => {
  it('직접 입력한 프롬프트를 프로젝트 이름과 함께 돌려준다', () => {
    expect(parseTranscriptLine(line({}), day)).toEqual({
      time: noon,
      source: 'claude-code',
      title: '수집기 만들어 줘',
      group: 'daylog',
      path: '/Users/me/work/daylog',
      text: '수집기 만들어 줘',
    })
  })

  it('도구 결과, 시스템 메시지, 서브에이전트, 응답은 뺀다', () => {
    const toolResult = { content: [{ type: 'tool_result', content: 'ok' }] }
    expect(parseTranscriptLine(line({ origin: undefined, message: toolResult }), day)).toBeNull()
    expect(parseTranscriptLine(line({ origin: undefined, isMeta: true }), day)).toBeNull()
    expect(parseTranscriptLine(line({ isSidechain: true }), day)).toBeNull()
    expect(parseTranscriptLine(line({ isCompactSummary: true }), day)).toBeNull()
    expect(parseTranscriptLine(line({ type: 'assistant' }), day)).toBeNull()
  })

  it('origin이 없는 예전 기록은 태그로 시작하는 메시지만 거른다', () => {
    const cmd = { content: '<command-name>/clear</command-name>' }
    expect(parseTranscriptLine(line({ origin: undefined, message: cmd }), day)).toBeNull()
    expect(parseTranscriptLine(line({ origin: undefined }), day)?.title).toBe('수집기 만들어 줘')
  })

  it('오늘이 아니면 뺀다', () => {
    const yesterday = new Date(2026, 10, 30, 23, 59).toISOString()
    expect(parseTranscriptLine(line({ timestamp: yesterday }), day)).toBeNull()
  })

  it('긴 프롬프트는 한 줄로 줄여 자른다', () => {
    const long = `첫 줄\n\n${'가'.repeat(200)}`
    const title = parseTranscriptLine(line({ message: { content: long } }), day)!.title
    expect(title.startsWith('첫 줄 가')).toBe(true)
    expect(title.length).toBe(121)
  })

  it('깨진 줄은 무시한다', () => {
    expect(parseTranscriptLine('{not json', day)).toBeNull()
  })
})

describe('collectClaudeCode', () => {
  it('프로젝트 폴더의 jsonl을 모두 읽어 시간순으로 돌려준다', async () => {
    const root = mkdtempSync(join(tmpdir(), 'daylog-cc-'))
    mkdirSync(join(root, 'a'))
    mkdirSync(join(root, 'b'))
    const late = new Date(2026, 11, 1, 15).toISOString()
    writeFileSync(join(root, 'a', 's1.jsonl'), [line({ timestamp: late, message: { content: '두 번째' } })].join('\n'))
    writeFileSync(join(root, 'b', 's2.jsonl'), [line({}), line({ type: 'assistant' })].join('\n'))
    writeFileSync(join(root, 'b', 'note.txt'), line({}))
    writeFileSync(join(root, 'b', 'locked.jsonl'), line({}))
    chmodSync(join(root, 'b', 'locked.jsonl'), 0o000)

    const today = { start: day.start, end: new Date(8.64e15) }
    const titles = (await collectClaudeCode(today, root)).map((a) => a.title)
    expect(titles).toEqual(['수집기 만들어 줘', '두 번째'])
  })

  it('폴더가 없으면 빈 목록', async () => {
    expect(await collectClaudeCode(day, '/nonexistent/daylog')).toEqual([])
  })
})

describe('TranscriptParser', () => {
  const tool = (name: string, input: Record<string, unknown> = {}) =>
    JSON.stringify({
      type: 'assistant',
      timestamp: noon,
      message: { content: [{ type: 'tool_use', name, input }] },
    })

  it('프롬프트 뒤의 도구 사용과 수정 파일을 그 프롬프트에 붙인다', () => {
    const p = new TranscriptParser(day)
    ;[
      line({ message: { content: '피그마 https://www.figma.com/design/k/name 확인' } }),
      tool('mcp__figma__use_figma'),
      tool('Edit', { file_path: '/repo/src/a.ts' }),
      tool('Write', { file_path: '/Users/me/.claude/projects/x/memory/m.md' }),
      tool('Edit', { file_path: '/repo/src/a.ts' }),
      line({ message: { content: '다음 작업' } }),
      tool('Bash'),
    ].forEach((l) => p.push(l))

    const [first, second] = p.activities
    expect(first.tools).toEqual(['mcp__figma__use_figma', 'Edit', 'Write', 'Edit'])
    expect(first.files).toEqual(['/repo/src/a.ts'])
    expect(first.links).toEqual(['https://www.figma.com/design/k/name'])
    expect(second.tools).toEqual(['Bash'])
    expect(second.files).toBeUndefined()
  })

  it('오늘이 아닌 프롬프트 뒤의 도구는 앞 작업에 붙이지 않는다', () => {
    const p = new TranscriptParser(day)
    const yesterday = new Date(2026, 10, 30, 12).toISOString()
    ;[line({}), line({ timestamp: yesterday }), tool('Edit', { file_path: '/repo/b.ts' })].forEach((l) => p.push(l))
    expect(p.activities).toHaveLength(1)
    expect(p.activities[0].files).toBeUndefined()
  })
})
