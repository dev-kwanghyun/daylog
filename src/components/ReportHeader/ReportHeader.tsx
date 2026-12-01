import { Button } from 'dotori-ui'
import { PixelIcon } from '@/components/PixelIcon'
import type { ReportHeaderProps } from './ReportHeader.types'

const ACORN = [
  '....#....',
  '....#....',
  '.#######.',
  '#########',
  '.#######.',
  '.#.....#.',
  '.#.....#.',
  '..#...#..',
  '...###...',
]

export function ReportHeader({ dateLabel, leaveTime, total, isLoading, onRefresh, onDaily, isDailyDisabled }: ReportHeaderProps) {
  return (
    <header className="dl-header">
      <PixelIcon pattern={ACORN} color="var(--dt-color-primary)" pixel={5} className="dl-header__logo" />
      <div className="dl-header__text">
        <p className="dl-header__brand">daylog</p>
        <h1 className="dl-header__title">{dateLabel}</h1>
        <p className="dl-muted">
          {leaveTime && <>퇴근 {leaveTime}</>}
          {total !== undefined && <> · 오늘 {total}건 기록</>}
        </p>
      </div>
      <div className="dl-header__actions">
        <Button size="sm" variant="secondary" loading={isLoading} onClick={onRefresh}>
          새로고침
        </Button>
        <Button size="sm" disabled={isLoading || isDailyDisabled} onClick={onDaily}>
          데일리 보고 뽑기
        </Button>
      </div>
    </header>
  )
}
