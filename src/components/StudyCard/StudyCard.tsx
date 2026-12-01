import { Panel } from 'dotori-ui'
import type { StudyCardProps } from './StudyCard.types'

export function StudyCard({ item, label }: StudyCardProps) {
  return (
    <Panel className="dl-study" title={item.title}>
      <p className="dl-study__meta">
        <span className="dl-badge">{item.category}</span>
        <span className="dl-muted">{label}</span>
      </p>
      <p className="dl-study__summary">{item.summary}</p>
      <ul className="dl-study__points">
        {item.points.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>
      {item.code && (
        <pre className="dl-study__code">
          <code>{item.code}</code>
        </pre>
      )}
      <p className="dl-study__keywords">
        <span className="dl-muted">더 찾아보기</span>
        {item.keywords.map((k) => (
          <code key={k} className="dl-keyword">
            {k}
          </code>
        ))}
      </p>
    </Panel>
  )
}
