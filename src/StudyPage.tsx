import { useState } from 'react'
import { StudyCard } from '@/components/StudyCard'
import { STUDY_ITEMS } from '@/study/data'
import { pastDays, pickIndex } from '@/study/pick'

const dateLabel = (d: Date) => d.toLocaleDateString('ko-KR', { month: 'long', day: 'numeric', weekday: 'short' })

export function StudyPage() {
  const today = new Date()
  const todays = STUDY_ITEMS[pickIndex(today, STUDY_ITEMS.length)]
  const past = pastDays(today, STUDY_ITEMS.length)
  const [openId, setOpenId] = useState<string | null>(null)

  return (
    <div className="dl-study-page">
      <StudyCard item={todays} label={`오늘의 지식 · ${dateLabel(today)}`} />
      {past.length > 0 && (
        <section className="dl-study-past" aria-label="지난 지식">
          <h2 className="dl-study-past__title">지난 지식</h2>
          {past.map(([date, index]) => {
            const item = STUDY_ITEMS[index]
            const isOpen = openId === item.id
            return isOpen ? (
              <div key={item.id}>
                <button type="button" className="dl-study-past__row" onClick={() => setOpenId(null)}>
                  <span className="dl-muted">{dateLabel(date)}</span>
                  <span className="dl-study-past__name">▾ {item.title}</span>
                </button>
                <StudyCard item={item} label={dateLabel(date)} />
              </div>
            ) : (
              <button key={item.id} type="button" className="dl-study-past__row" onClick={() => setOpenId(item.id)}>
                <span className="dl-muted">{dateLabel(date)}</span>
                <span className="dl-study-past__name">▸ {item.title}</span>
                <span className="dl-badge">{item.category}</span>
              </button>
            )
          })}
        </section>
      )}
    </div>
  )
}
