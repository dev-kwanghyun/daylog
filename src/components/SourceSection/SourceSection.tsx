import { Panel } from 'dotori-ui'
import type { Activity } from '@shared/types'
import { ActivityGroup } from '@/components/ActivityGroup'
import { PixelIcon } from '@/components/PixelIcon'
import type { SourceSectionProps } from './SourceSection.types'

function groupBy(items: Activity[]) {
  const groups = new Map<string, Activity[]>()
  for (const item of items) {
    const key = item.group ?? '기타'
    groups.set(key, [...(groups.get(key) ?? []), item])
  }
  return [...groups].sort((a, b) => b[1].length - a[1].length)
}

export function SourceSection({ meta, activities, error }: SourceSectionProps) {
  const groups = activities ? groupBy(activities) : []
  return (
    <Panel
      id={meta.source}
      className="dl-section"
      title={
        <span className="dl-section__title">
          <PixelIcon pattern={meta.icon} color={meta.color} />
          {meta.title}
        </span>
      }
    >
      {!activities && !error && <p className="dl-empty">모으는 중…</p>}
      {error && <p className="dl-empty dl-empty--error">못 읽었어요 · {error}</p>}
      {activities && !error && activities.length === 0 && <p className="dl-empty">오늘은 기록이 없어요.</p>}
      {groups.map(([name, list], i) => (
        <ActivityGroup key={name} name={name} activities={list} defaultOpen={i === 0} />
      ))}
    </Panel>
  )
}
