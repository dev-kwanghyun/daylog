import { Button, Panel } from 'dotori-ui'
import type { ReactNode } from 'react'
import type { SummaryPanelProps } from './SummaryPanel.types'

function renderReport(text: string) {
  const blocks: ReactNode[] = []
  let items: string[] = []
  const flush = () => {
    if (items.length === 0) return
    blocks.push(
      <ul key={`ul-${blocks.length}`} className="dl-summary__list">
        {items.map((t, i) => (
          <li key={i}>{t}</li>
        ))}
      </ul>,
    )
    items = []
  }
  for (const raw of text.split('\n')) {
    const line = raw.trim()
    if (!line || line.startsWith('[일일 업무 보고]')) continue
    if (line.startsWith('■')) {
      flush()
      const [, name, time] = line.match(/^■\s*(.+?)\s*(\([^)]*\))?$/) ?? [null, line.slice(1)]
      blocks.push(
        <h3 key={`h-${blocks.length}`} className="dl-summary__project">
          {name} {time && <span className="dl-muted">{time.slice(1, -1)}</span>}
        </h3>,
      )
    } else {
      items.push(line.replace(/^[-·•]\s*/, ''))
    }
  }
  flush()
  return blocks
}

export function SummaryPanel({ text, isLoading, fallbackReason, onRetry, onOpen }: SummaryPanelProps) {
  return (
    <Panel className="dl-summary" tone="raised" title="오늘 한 일">
      {isLoading && <p className="dl-empty">AI가 오늘 기록을 정리하고 있어요…</p>}
      {!isLoading && fallbackReason && (
        <p className="dl-summary__note">AI 정리를 못 했어요 ({fallbackReason}). 규칙으로 대신 정리했어요.</p>
      )}
      {!isLoading && text && <div className="dl-summary__body">{renderReport(text)}</div>}
      <div className="dl-summary__actions">
        <Button size="sm" variant="ghost" disabled={isLoading} onClick={onRetry}>
          다시 정리
        </Button>
        <Button size="sm" variant="secondary" disabled={isLoading || !text} onClick={onOpen}>
          고쳐서 복사하기
        </Button>
      </div>
    </Panel>
  )
}
