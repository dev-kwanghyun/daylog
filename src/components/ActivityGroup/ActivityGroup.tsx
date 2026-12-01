import { ActivityItem } from '@/components/ActivityItem'
import type { ActivityGroupProps } from './ActivityGroup.types'

export function ActivityGroup({ name, activities, defaultOpen }: ActivityGroupProps) {
  return (
    <details className="dl-group" open={defaultOpen}>
      <summary className="dl-group__summary">
        <span className="dl-group__name">{name}</span>
        <span className="dl-badge">{activities.length}건</span>
      </summary>
      <ul className="dl-group__list">
        {activities.map((a, i) => (
          <ActivityItem key={`${a.time}-${i}`} activity={a} />
        ))}
      </ul>
    </details>
  )
}
