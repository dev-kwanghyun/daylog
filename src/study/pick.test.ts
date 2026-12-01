import { describe, expect, it } from 'vitest'
import { STUDY_ITEMS } from './data'
import { dayIndex, pastDays, pickIndex } from './pick'

const start = new Date(2026, 11, 1)
const d = (m: number, day: number, h = 9) => new Date(2026, m, day, h)

describe('pickIndex', () => {
  it('시작일은 첫 번째, 다음 날은 두 번째', () => {
    expect(pickIndex(d(11, 1), 30, start)).toBe(0)
    expect(pickIndex(d(11, 2), 30, start)).toBe(1)
  })

  it('같은 날은 시간과 상관없이 같다', () => {
    expect(pickIndex(d(11, 5, 0), 30, start)).toBe(pickIndex(d(11, 5, 23), 30, start))
  })

  it('목록을 다 돌면 처음부터', () => {
    expect(pickIndex(d(11, 31), 30, start)).toBe(0)
  })

  it('시작일 이전이어도 범위 안의 값', () => {
    expect(pickIndex(d(10, 30), 30, start)).toBe(29)
  })
})

describe('pastDays', () => {
  it('어제부터 거꾸로, 시작일까지만', () => {
    const past = pastDays(d(11, 3), 30, start)
    expect(past.map(([, i]) => i)).toEqual([1, 0])
    expect(dayIndex(past[0][0], start)).toBe(1)
  })

  it('시작일에는 지난 날이 없다', () => {
    expect(pastDays(d(11, 1), 30, start)).toEqual([])
  })

  it('한 바퀴를 넘으면 겹치지 않게 자른다', () => {
    expect(pastDays(d(11, 31) , 30, start)).toHaveLength(29)
  })
})

describe('STUDY_ITEMS', () => {
  it('id가 겹치지 않는다', () => {
    const ids = STUDY_ITEMS.map((s) => s.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
})
