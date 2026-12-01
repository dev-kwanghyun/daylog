import { Button } from 'dotori-ui'
import { useEffect, useRef, useState } from 'react'
import type { AlgoState, RunResult } from '@shared/algo'
import { PROBLEMS } from '@shared/problems'
import { CodeEditor } from '@/components/CodeEditor'
import { ProblemView } from '@/components/ProblemView'
import { RunResults } from '@/components/RunResults'
import { pickIndex } from '@/study/pick'

const SAVE_DELAY_MS = 600

export function AlgoPage() {
  const todayId = PROBLEMS[pickIndex(new Date(), PROBLEMS.length)].id
  const [selectedId, setSelectedId] = useState(todayId)
  const [state, setState] = useState<AlgoState | null>(null)
  const [code, setCode] = useState('')
  const [result, setResult] = useState<RunResult | null>(null)
  const [isRunning, setIsRunning] = useState(false)
  const saveTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  const problem = PROBLEMS.find((p) => p.id === selectedId) ?? PROBLEMS[0]

  useEffect(() => {
    void window.daylog.algoLoad().then(setState)
  }, [])

  useEffect(() => {
    if (!state) return
    setCode(state.code[problem.id] ?? problem.starter)
    setResult(null)
  }, [problem.id, state === null])

  const change = (next: string) => {
    setCode(next)
    setState((s) => s && { ...s, code: { ...s.code, [problem.id]: next } })
    clearTimeout(saveTimer.current)
    const id = problem.id
    saveTimer.current = setTimeout(() => void window.daylog.algoSaveCode(id, next), SAVE_DELAY_MS)
  }

  const run = () => {
    if (isRunning) return
    setIsRunning(true)
    clearTimeout(saveTimer.current)
    void window.daylog
      .algoRun(problem.id, code)
      .then(({ result, state }) => {
        setResult(result)
        setState(state)
      })
      .catch((e: unknown) => {
        setResult({ compileError: e instanceof Error ? e.message : String(e), cases: [], passed: 0 })
      })
      .finally(() => setIsRunning(false))
  }

  const replace = (next: string, message: string) => {
    if (code !== next && !window.confirm(message)) return
    change(next)
    setResult(null)
  }

  const solvedCount = state ? Object.keys(state.solved).length : 0

  return (
    <div className="dl-algo">
      <div className="dl-algo__bar">
        <label className="dl-algo__picker">
          <span className="dl-muted">문제</span>
          <select value={selectedId} onChange={(e) => setSelectedId(e.target.value)}>
            {PROBLEMS.map((p, i) => (
              <option key={p.id} value={p.id}>
                {state?.solved[p.id] ? '✓ ' : ' '}
                {i + 1}. {p.title} · {p.difficulty}
                {p.id === todayId ? ' (오늘)' : ''}
              </option>
            ))}
          </select>
        </label>
        {selectedId !== todayId && (
          <Button size="sm" variant="ghost" onClick={() => setSelectedId(todayId)}>
            오늘의 문제로
          </Button>
        )}
        <span className="dl-muted dl-algo__count">
          푼 문제 {solvedCount}/{PROBLEMS.length}
        </span>
      </div>

      <div className="dl-algo__split">
        <ProblemView problem={problem} solvedOn={state?.solved[problem.id]} />
        <div className="dl-algo__work">
          {state ? (
            <CodeEditor docKey={problem.id} value={code} onChange={change} onRun={run} />
          ) : (
            <div className="dl-editor" />
          )}
          <div className="dl-algo__actions">
            <Button size="sm" variant="ghost" onClick={() => replace(problem.starter, '작성한 코드를 지우고 처음으로 돌릴까요?')}>
              초기화
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => replace(problem.solution, '모범 답안으로 바꿀까요? 작성한 코드는 사라져요.')}
            >
              모범 답안
            </Button>
            <span className="dl-muted dl-algo__hint">⌘ Enter</span>
            <Button size="sm" loading={isRunning} onClick={run}>
              실행
            </Button>
          </div>
          {result && <RunResults result={result} total={problem.tests.length} />}
        </div>
      </div>
    </div>
  )
}
