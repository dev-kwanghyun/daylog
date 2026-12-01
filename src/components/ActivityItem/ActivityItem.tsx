import type { ActivityItemProps } from './ActivityItem.types'


const hhmm = (iso: string) =>
  new Date(iso).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', hour12: false })

export function ActivityItem({ activity }: ActivityItemProps) {
  return (
    <li className="dl-item">
      <time className="dl-item__time" dateTime={activity.time}>
        {hhmm(activity.time)}
      </time>
      <span className="dl-item__title" title={activity.title}>
        {activity.title}
      </span>
    </li>
  )
}
