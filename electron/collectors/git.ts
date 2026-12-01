import { execFile } from 'node:child_process'
import { readdir } from 'node:fs/promises'
import { basename, join } from 'node:path'
import { promisify } from 'node:util'
import type { Activity } from '../../shared/types'
import type { Day } from './types'

const run = promisify(execFile)

const SCAN_DEPTH = 3
const SKIP_DIRS = new Set(['node_modules', 'Library', 'dist', 'out', 'build'])
const SEP = '\x1f'

async function git(cwd: string, args: string[]): Promise<string> {
  const { stdout } = await run('git', ['-C', cwd, ...args], { maxBuffer: 10 * 1024 * 1024 })
  return stdout.trim()
}

export async function findRepos(root: string, depth = SCAN_DEPTH): Promise<string[]> {
  const entries = await readdir(root, { withFileTypes: true }).catch(() => [])
  if (entries.some((e) => e.name === '.git')) return [root]
  if (depth === 0) return []
  const dirs = entries.filter((e) => e.isDirectory() && !e.name.startsWith('.') && !SKIP_DIRS.has(e.name))
  return (await Promise.all(dirs.map((d) => findRepos(join(root, d.name), depth - 1)))).flat()
}

async function toplevels(dirs: string[]): Promise<string[]> {
  const tops = await Promise.all(dirs.map((d) => git(d, ['rev-parse', '--show-toplevel']).catch(() => null)))
  return [...new Set(tops.filter((t): t is string => !!t))]
}

export function parseLog(stdout: string, repo: string): Activity[] {
  return stdout
    .split('\n')
    .filter(Boolean)
    .map((line) => {
      const [, time, subject] = line.split(SEP)
      return { time: new Date(time).toISOString(), source: 'git' as const, title: subject, group: basename(repo), path: repo }
    })
}

async function commitsIn(repo: string, day: Day): Promise<Activity[]> {
  const email = await git(repo, ['config', 'user.email']).catch(() => '')
  if (!email) return []
  const stdout = await git(repo, [
    'log',
    '--all',
    '--no-merges',
    `--author=${email}`,
    `--since=${day.start.toISOString()}`,
    `--until=${day.end.toISOString()}`,
    `--format=%H${SEP}%aI${SEP}%s`,
  ])
  const seen = new Set<string>()
  const unique = stdout
    .split('\n')
    .filter((l) => {
      const hash = l.split(SEP)[0]
      if (!hash || seen.has(hash)) return false
      seen.add(hash)
      return true
    })
    .join('\n')
  return parseLog(unique, repo)
}

export async function collectGit(day: Day, roots: string[], extraDirs: string[] = []): Promise<Activity[]> {
  const found = (await Promise.all(roots.map((r) => findRepos(r)))).flat()
  const repos = await toplevels([...found, ...extraDirs])
  const results = await Promise.all(repos.map((r) => commitsIn(r, day).catch(() => [])))
  return results.flat().sort((a, b) => a.time.localeCompare(b.time))
}
