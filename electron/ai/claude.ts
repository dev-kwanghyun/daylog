import { execFile } from 'node:child_process'
import { existsSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { join } from 'node:path'

const TIMEOUT_MS = 120_000

export function findClaude(): string {
  const candidates = [
    join(homedir(), '.local', 'bin', 'claude'),
    join(homedir(), '.claude', 'local', 'claude'),
    '/opt/homebrew/bin/claude',
    '/usr/local/bin/claude',
  ]
  return candidates.find((p) => existsSync(p)) ?? 'claude'
}

interface ClaudeJson {
  result?: string
  is_error?: boolean
}

export function askClaude(input: string, systemPrompt: string, model = 'sonnet'): Promise<string> {
  return new Promise((resolve, reject) => {
    const child = execFile(
      findClaude(),
      ['-p', '--no-session-persistence', '--tools', '', '--model', model, '--output-format', 'json', '--system-prompt', systemPrompt],
      { cwd: tmpdir(), timeout: TIMEOUT_MS, maxBuffer: 10 * 1024 * 1024 },
      (error, stdout, stderr) => {
        if (error) {
          const reason = (error as NodeJS.ErrnoException).code === 'ENOENT' ? 'Claude Code를 찾지 못했어요' : stderr.trim() || error.message
          reject(new Error(reason))
          return
        }
        try {
          const json = JSON.parse(stdout) as ClaudeJson
          if (json.is_error || !json.result) reject(new Error(json.result || 'AI 응답이 비어 있어요'))
          else resolve(json.result.trim())
        } catch {
          reject(new Error('AI 응답을 읽지 못했어요'))
        }
      },
    )
    child.stdin?.end(input)
  })
}
