import type { Activity } from '../../shared/types'

export interface Day {
  start: Date
  end: Date
}

export function dayOf(date: Date): Day {
  const start = new Date(date)
  start.setHours(0, 0, 0, 0)
  const end = new Date(start)
  end.setDate(end.getDate() + 1)
  return { start, end }
}

export const inDay = (time: Date, day: Day) => time >= day.start && time < day.end

export type Collector = (day: Day) => Promise<Activity[]>
