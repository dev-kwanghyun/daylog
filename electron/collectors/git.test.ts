import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, realpathSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { collectGit, findRepos } from './git'
import { dayOf } from './types'

function makeRepo(dir: string, email: string) {
  mkdirSync(dir, { recursive: true })
  const git = (...args: string[]) => execFileSync('git', ['-C', dir, ...args], { stdio: 'ignore' })
  git('init', '-q', '-b', 'main')
  git('config', 'user.email', email)
  git('config', 'user.name', 'me')
  git('config', 'commit.gpgsign', 'false')
  return (message: string, author = email) => {
    writeFileSync(join(dir, `${Math.random()}.txt`), message)
    git('add', '.')
    git('-c', `user.email=${author}`, 'commit', '-q', '-m', message)
  }
}

describe('collectGit', () => {
  it('설정 폴더 아래 저장소와 따로 받은 폴더에서 오늘 내 커밋만 모은다', async () => {
    const root = realpathSync(mkdtempSync(join(tmpdir(), 'daylog-git-')))
    const commitA = makeRepo(join(root, 'work', 'a'), 'me@test.dev')
    const commitB = makeRepo(join(root, 'elsewhere', 'b'), 'me@test.dev')
    commitA('A 첫 커밋')
    commitA('남의 커밋', 'other@test.dev')
    commitB('B 커밋')

    const day = dayOf(new Date())
    mkdirSync(join(root, 'elsewhere', 'b', 'src'))
    const commits = await collectGit(day, [join(root, 'work')], [join(root, 'elsewhere', 'b', 'src')])

    expect(commits.map((c) => [c.group, c.title]).sort()).toEqual([
      ['a', 'A 첫 커밋'],
      ['b', 'B 커밋'],
    ])
    expect(commits.every((c) => c.source === 'git')).toBe(true)
  })

  it('어제 이전 범위면 아무것도 없다', async () => {
    const root = realpathSync(mkdtempSync(join(tmpdir(), 'daylog-git-')))
    makeRepo(join(root, 'a'), 'me@test.dev')('오늘 커밋')
    const yesterday = new Date()
    yesterday.setDate(yesterday.getDate() - 1)
    expect(await collectGit(dayOf(yesterday), [root])).toEqual([])
  })
})

describe('findRepos', () => {
  it('node_modules와 숨김 폴더는 들어가지 않는다', async () => {
    const root = realpathSync(mkdtempSync(join(tmpdir(), 'daylog-find-')))
    makeRepo(join(root, 'node_modules', 'x'), 'a@b.c')
    makeRepo(join(root, '.cache', 'y'), 'a@b.c')
    makeRepo(join(root, 'real'), 'a@b.c')
    expect(await findRepos(root)).toEqual([join(root, 'real')])
  })
})
