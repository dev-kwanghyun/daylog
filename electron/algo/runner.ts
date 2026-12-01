import { Worker } from 'node:worker_threads'
import { transform } from 'sucrase'
import type { CaseResult, Compare, RunResult, TestCase } from '../../shared/algo'

const CASE_TIMEOUT_MS = 2000
const MAX_LOGS = 50

const WORKER_SOURCE = `
const { parentPort, workerData } = require('node:worker_threads')
const vm = require('node:vm')
const { js, fnName, cases, timeout, maxLogs } = workerData
const fmt = (v) => {
  if (typeof v === 'string') return v
  try { return JSON.stringify(v) ?? String(v) } catch { return String(v) }
}
const results = cases.map((argsJson) => {
  const logs = []
  const log = (...a) => { if (logs.length < maxLogs) logs.push(a.map(fmt).join(' ')) }
  const ctx = vm.createContext({ console: { log, info: log, warn: log, error: log }, __args: argsJson })
  const start = performance.now()
  try {
    vm.runInContext(js, ctx, { timeout })
    const found = vm.runInContext('typeof ' + fnName + " === 'function'", ctx)
    if (!found) throw new Error(fnName + ' 함수를 찾지 못했어요')
    const out = vm.runInContext(
      'const __r = ' + fnName + '(...JSON.parse(__args)); __r === undefined ? "__undefined__" : JSON.stringify(__r)',
      ctx,
      { timeout },
    )
    return { out, logs, ms: performance.now() - start }
  } catch (e) {
    const timedOut = e && e.code === 'ERR_SCRIPT_EXECUTION_TIMEOUT'
    const message = timedOut ? '시간 초과 (' + timeout + 'ms)' : (e && e.message) || String(e)
    return { error: message, logs, ms: performance.now() - start }
  }
})
parentPort.postMessage(results)
`

interface RawResult {
  out?: string
  error?: string
  logs: string[]
  ms: number
}

export function toJs(ts: string): string {
  const withoutExport = ts.replace(/^(\s*)export\s+(default\s+)?/gm, '$1')
  return transform(withoutExport, { transforms: ['typescript'] }).code
}

const canonical = (v: unknown) => JSON.stringify(v)

export function isEqual(actual: unknown, expected: unknown, mode: Compare = 'exact'): boolean {
  if (mode === 'unordered' && Array.isArray(actual) && Array.isArray(expected)) {
    const sort = (a: unknown[]) => a.map(canonical).sort()
    return canonical(sort(actual)) === canonical(sort(expected))
  }
  if (mode === 'groups' && Array.isArray(actual) && Array.isArray(expected)) {
    const norm = (a: unknown[]) =>
      a
        .map((g) => (Array.isArray(g) ? canonical(g.map(canonical).sort()) : canonical(g)))
        .sort()
    return canonical(norm(actual)) === canonical(norm(expected))
  }
  return canonical(actual) === canonical(expected)
}

function runInWorker(js: string, fnName: string, cases: TestCase[]): Promise<RawResult[]> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(WORKER_SOURCE, {
      eval: true,
      workerData: {
        js,
        fnName,
        cases: cases.map((c) => JSON.stringify(c.args)),
        timeout: CASE_TIMEOUT_MS,
        maxLogs: MAX_LOGS,
      },
      resourceLimits: { maxOldGenerationSizeMb: 256 },
    })
    const guard = setTimeout(() => {
      void worker.terminate()
      reject(new Error('실행이 너무 오래 걸려서 멈췄어요'))
    }, CASE_TIMEOUT_MS * cases.length + 3000)
    worker.once('message', (results: RawResult[]) => {
      clearTimeout(guard)
      void worker.terminate()
      resolve(results)
    })
    worker.once('error', (e) => {
      clearTimeout(guard)
      reject(e.message.includes('memory') ? new Error('메모리를 너무 많이 썼어요') : e)
    })
  })
}

export async function runSolution(code: string, fnName: string, tests: TestCase[], compare?: Compare): Promise<RunResult> {
  let js: string
  try {
    js = toJs(code)
  } catch (e) {
    return { compileError: e instanceof Error ? e.message : String(e), cases: [], passed: 0 }
  }
  const raw = await runInWorker(js, fnName, tests)
  const cases: CaseResult[] = raw.map((r, i) => {
    const { args, expected } = tests[i]
    if (r.error !== undefined) return { pass: false, args, expected, error: r.error, logs: r.logs, ms: r.ms }
    const actual = r.out === '__undefined__' ? undefined : JSON.parse(r.out ?? 'null')
    return { pass: isEqual(actual, expected, compare), args, expected, actual, logs: r.logs, ms: r.ms }
  })
  return { cases, passed: cases.filter((c) => c.pass).length }
}
