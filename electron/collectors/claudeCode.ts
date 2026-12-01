import { createReadStream } from 'node:fs'
import { readdir, stat } from 'node:fs/promises'
import { homedir } from 'node:os'
import { basename, join } from 'node:path'
import { createInterface } from 'node:readline'
import type { Activity } from '../../shared/types'
import { type Day, inDay } from './types'

const TITLE_MAX = 120
const TEXT_MAX = 1000

const EDIT_TOOLS: Record<string, string> = {
  Edit: 'file_path',
  MultiEdit: 'file_path',
  Write: 'file_path',
  NotebookEdit: 'notebook_path',
}

const IGNORED_PATH = /\/\.claude\/|^\/(private\/)?tmp\/|^\/var\/folders\//

interface ContentBlock {
  type?: string
  text?: string
  name?: string
  input?: Record<string, unknown>
}

interface TranscriptLine {
  type?: string
  isSidechain?: boolean
  isMeta?: boolean
  isCompactSummary?: boolean
  timestamp?: string
  cwd?: string
  origin?: { kind?: string }
  message?: { content?: unknown }
}

function promptText(content: unknown): string | null {
  if (typeof content === 'string') return content
  if (!Array.isArray(content)) return null
  if (content.some((b) => b?.type === 'tool_result')) return null
  const text = (content as ContentBlock[])
    .filter((b) => b?.type === 'text' && typeof b.text === 'string')
    .map((b) => b.text as string)
    .join('\n')
  return text || null
}

export function extractLinks(text: string): string[] {
  return [...new Set(text.match(/(?:https?|file):\/\/[^\s<>"')]+/g) ?? [])]
}

export function parseTranscriptLine(line: string, day: Day): Activity | null {
  let entry: TranscriptLine
  try {
    entry = JSON.parse(line)
  } catch {
    return null
  }
  return promptFrom(entry, day)
}

function promptFrom(entry: TranscriptLine, day: Day): Activity | null {
  if (entry.type !== 'user' || entry.isSidechain || entry.isMeta || entry.isCompactSummary) return null
  if (!entry.timestamp) return null
  if (entry.origin && entry.origin.kind !== 'human') return null

  const text = promptText(entry.message?.content)?.trim()
  if (!text || (!entry.origin && text.startsWith('<'))) return null

  const time = new Date(entry.timestamp)
  if (Number.isNaN(time.getTime()) || !inDay(time, day)) return null

  const oneLine = text.replace(/\s+/g, ' ')
  const links = extractLinks(text)
  return {
    time: time.toISOString(),
    source: 'claude-code',
    title: oneLine.length > TITLE_MAX ? `${oneLine.slice(0, TITLE_MAX)}…` : oneLine,
    group: entry.cwd ? basename(entry.cwd) : undefined,
    path: entry.cwd,
    text: oneLine.slice(0, TEXT_MAX),
    ...(links.length > 0 && { links }),
  }
}

function toolUses(entry: TranscriptLine): { tools: string[]; files: string[] } {
  const tools: string[] = []
  const files: string[] = []
  if (entry.type !== 'assistant' || entry.isSidechain || !Array.isArray(entry.message?.content)) {
    return { tools, files }
  }
  for (const block of entry.message.content as ContentBlock[]) {
    if (block?.type !== 'tool_use' || !block.name) continue
    tools.push(block.name)
    const key = EDIT_TOOLS[block.name]
    const file = key ? block.input?.[key] : undefined
    if (typeof file === 'string' && !IGNORED_PATH.test(file)) files.push(file)
  }
  return { tools, files }
}

export class TranscriptParser {
  readonly activities: Activity[] = []
  private current: Activity | null = null
  private readonly day: Day

  constructor(day: Day) {
    this.day = day
  }

  push(line: string) {
    let entry: TranscriptLine
    try {
      entry = JSON.parse(line)
    } catch {
      return
    }
    const prompt = promptFrom(entry, this.day)
    if (prompt) {
      this.current = prompt
      this.activities.push(prompt)
      return
    }
    if (entry.type === 'user' && entry.origin?.kind === 'human') this.current = null
    if (!this.current) return
    const { tools, files } = toolUses(entry)
    if (tools.length > 0) this.current.tools = [...(this.current.tools ?? []), ...tools]
    if (files.length > 0) this.current.files = [...new Set([...(this.current.files ?? []), ...files])]
  }
}

async function readTranscript(file: string, day: Day): Promise<Activity[]> {
  const parser = new TranscriptParser(day)
  try {
    const lines = createInterface({ input: createReadStream(file, 'utf8'), crlfDelay: Infinity })
    for await (const line of lines) parser.push(line)
  } catch {
  }
  return parser.activities
}

export async function collectClaudeCode(
  day: Day,
  root = join(homedir(), '.claude', 'projects'),
): Promise<Activity[]> {
  let projects: string[]
  try {
    projects = await readdir(root)
  } catch {
    return []
  }
  const files = (
    await Promise.all(
      projects.map(async (project) => {
        const dir = join(root, project)
        const names = await readdir(dir).catch(() => [] as string[])
        return names.filter((n) => n.endsWith('.jsonl')).map((n) => join(dir, n))
      }),
    )
  ).flat()

  const modifiedToday = async (f: string) => {
    const info = await stat(f).catch(() => null)
    return info !== null && info.mtime >= day.start
  }
  const flags = await Promise.all(files.map(modifiedToday))
  const todays = files.filter((_, i) => flags[i])

  const activities = (await Promise.all(todays.map((f) => readTranscript(f, day)))).flat()
  return activities.sort((a, b) => a.time.localeCompare(b.time))
}
