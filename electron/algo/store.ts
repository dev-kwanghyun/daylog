import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import type { AlgoState } from '../../shared/algo'

export function createAlgoStore(file: string) {
  const load = (): AlgoState => {
    try {
      const data = JSON.parse(readFileSync(file, 'utf8'))
      return { code: data.code ?? {}, solved: data.solved ?? {} }
    } catch {
      return { code: {}, solved: {} }
    }
  }
  const save = (state: AlgoState) => {
    mkdirSync(dirname(file), { recursive: true })
    writeFileSync(file, JSON.stringify(state, null, 2))
  }
  return {
    load,
    saveCode(id: string, code: string) {
      const state = load()
      state.code[id] = code
      save(state)
    },
    markSolved(id: string, date: string) {
      const state = load()
      if (!state.solved[id]) {
        state.solved[id] = date
        save(state)
      }
      return state
    },
  }
}
