export const STUDY_START = new Date(2026, 11, 1)

const DAY_MS = 24 * 60 * 60 * 1000

export function dayIndex(date: Date, start = STUDY_START): number {
  const a = Date.UTC(start.getFullYear(), start.getMonth(), start.getDate())
  const b = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
  return Math.round((b - a) / DAY_MS)
}

export function pickIndex(date: Date, length: number, start = STUDY_START): number {
  const i = dayIndex(date, start)
  return ((i % length) + length) % length
}

export function pastDays(date: Date, length: number, start = STUDY_START): [Date, number][] {
  const days = Math.min(dayIndex(date, start), length - 1)
  return Array.from({ length: Math.max(days, 0) }, (_, k) => {
    const d = new Date(date)
    d.setDate(d.getDate() - (k + 1))
    return [d, pickIndex(d, length, start)] as [Date, number]
  })
}
