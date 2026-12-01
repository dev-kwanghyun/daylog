const NOTIFY_BEFORE_MIN = 5
const LATE_LIMIT_MS = 60 * 60 * 1000

export function notifyAt(now: Date, leaveTime: string): Date {
  const [h, m] = leaveTime.split(':').map(Number)
  const at = new Date(now)
  at.setHours(h, m - NOTIFY_BEFORE_MIN, 0, 0)
  return at
}

export function shouldNotify(now: Date, leaveTime: string, notifiedOn: string | null): boolean {
  if (notifiedOn === now.toDateString()) return false
  const diff = now.getTime() - notifyAt(now, leaveTime).getTime()
  return diff >= 0 && diff < LATE_LIMIT_MS
}

export function startScheduler(getLeaveTime: () => string, onNotify: () => void) {
  let notifiedOn: string | null = null
  const tick = () => {
    const now = new Date()
    if (shouldNotify(now, getLeaveTime(), notifiedOn)) {
      notifiedOn = now.toDateString()
      onNotify()
    }
  }
  tick()
  const id = setInterval(tick, 30_000)
  return () => clearInterval(id)
}
