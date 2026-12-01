import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { PROBLEMS } from '../../shared/problems'
import { isEqual, runSolution } from './runner'
import { createAlgoStore } from './store'

describe('문제 데이터', () => {
  it.each(PROBLEMS.map((p) => [p.id, p] as const))('%s: 모범 답안이 모든 케이스를 통과한다', async (_, p) => {
    const result = await runSolution(p.solution, p.fnName, p.tests, p.compare)
    const failed = result.cases.filter((c) => !c.pass).map((c) => ({ args: c.args, expected: c.expected, actual: c.actual, error: c.error }))
    expect(result.compileError).toBeUndefined()
    expect(failed).toEqual([])
  })

  it.each(PROBLEMS.map((p) => [p.id, p] as const))('%s: 시작 코드는 통과하지 않는다', async (_, p) => {
    const result = await runSolution(p.starter, p.fnName, p.tests, p.compare)
    expect(result.passed).toBeLessThan(p.tests.length)
  })

  it('id가 겹치지 않는다', () => {
    expect(new Set(PROBLEMS.map((p) => p.id)).size).toBe(PROBLEMS.length)
  })
})

describe('runSolution', () => {
  const tests = [{ args: [1, 2], expected: 3 }]

  it('console.log를 모으고 export를 붙여도 돈다', async () => {
    const r = await runSolution('export function add(a: number, b: number) { console.log("hi", [a]); return a + b }', 'add', tests)
    expect(r.passed).toBe(1)
    expect(r.cases[0].logs).toEqual(['hi [1]'])
  })

  it('무한 루프는 시간 초과로 끊는다', async () => {
    const r = await runSolution('function add() { while (true) {} }', 'add', tests)
    expect(r.cases[0].error).toMatch(/시간 초과/)
  }, 10_000)

  it('문법 오류와 함수 이름 오류를 알려 준다', async () => {
    expect((await runSolution('function add( {', 'add', tests)).compileError).toBeDefined()
    expect((await runSolution('function plus() {}', 'add', tests)).cases[0].error).toMatch(/add 함수를 찾지 못했어요/)
  })

  it('케이스끼리 상태가 새지 않는다', async () => {
    const code = 'let n = 0; function f() { return ++n }'
    const r = await runSolution(code, 'f', [{ args: [], expected: 1 }, { args: [], expected: 1 }])
    expect(r.passed).toBe(2)
  })
})

describe('isEqual', () => {
  it('비교 방식별', () => {
    expect(isEqual([1, 2], [2, 1])).toBe(false)
    expect(isEqual([1, 2], [2, 1], 'unordered')).toBe(true)
    expect(isEqual([['b', 'a'], ['c']], [['c'], ['a', 'b']], 'groups')).toBe(true)
  })
})

describe('createAlgoStore', () => {
  it('코드와 처음 푼 날을 저장한다', () => {
    const store = createAlgoStore(join(mkdtempSync(join(tmpdir(), 'daylog-algo-')), 'algo.json'))
    store.saveCode('a', 'code')
    store.markSolved('a', '2026-12-01')
    store.markSolved('a', '2026-12-02')
    expect(store.load()).toEqual({ code: { a: 'code' }, solved: { a: '2026-12-01' } })
  })
})
