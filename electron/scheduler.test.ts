import { describe, expect, it } from 'vitest'
import { notifyAt, shouldNotify } from './scheduler'

const at = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number)
  return new Date(2026, 11, 1, h, m)
}

describe('notifyAt', () => {
  it('퇴근 시간 5분 전을 돌려준다', () => {
    expect(notifyAt(at('09:00'), '18:00')).toEqual(at('17:55'))
    expect(notifyAt(at('09:00'), '18:03')).toEqual(at('17:58'))
  })
})

describe('shouldNotify', () => {
  it('알림 시간 전에는 알리지 않는다', () => {
    expect(shouldNotify(at('17:54'), '18:00', null)).toBe(false)
  })

  it('알림 시간부터 한 시간 동안 알린다', () => {
    expect(shouldNotify(at('17:55'), '18:00', null)).toBe(true)
    expect(shouldNotify(at('18:54'), '18:00', null)).toBe(true)
    expect(shouldNotify(at('18:55'), '18:00', null)).toBe(false)
  })

  it('오늘 이미 알렸으면 다시 알리지 않는다', () => {
    const now = at('17:56')
    expect(shouldNotify(now, '18:00', now.toDateString())).toBe(false)
  })
})
