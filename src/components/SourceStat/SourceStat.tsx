import type { CSSProperties } from 'react'
import { PixelIcon } from '@/components/PixelIcon'
import type { SourceStatProps } from './SourceStat.types'

export function SourceStat({ meta, count, isFailed }: SourceStatProps) {
  return (
    <a className="dl-stat" href={`#${meta.source}`} style={{ '--dl-accent': meta.color } as CSSProperties}>
      <span className="dl-stat__label">
        <PixelIcon pattern={meta.icon} color={meta.color} />
        {meta.label}
      </span>
      <span className="dl-stat__count">{isFailed ? '!' : (count ?? '–')}</span>
    </a>
  )
}
