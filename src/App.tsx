import { useState } from 'react'
import { AlgoPage } from '@/AlgoPage'
import { type TabItem, Tabs } from '@/components/Tabs'
import { ReportPage } from '@/ReportPage'
import { StudyPage } from '@/StudyPage'

type TabKey = 'report' | 'study' | 'algo'

const TABS: TabItem<TabKey>[] = [
  { key: 'report', label: '오늘 보고서' },
  { key: 'study', label: 'study' },
  { key: 'algo', label: '알고리즘' },
]

const STORAGE_KEY = 'daylog:tab'

function savedTab(): TabKey {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return TABS.some((t) => t.key === saved) ? (saved as TabKey) : 'report'
  } catch {
    return 'report'
  }
}

export function App() {
  const [tab, setTab] = useState<TabKey>(savedTab)

  const change = (next: TabKey) => {
    setTab(next)
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
    }
  }

  return (
    <main className="dl-page">
      <Tabs items={TABS} value={tab} onChange={change} />
      <div id={`panel-${tab}`} role="tabpanel" aria-labelledby={`tab-${tab}`}>
        {tab === 'report' && <ReportPage />}
        {tab === 'study' && <StudyPage />}
        {tab === 'algo' && <AlgoPage />}
      </div>
    </main>
  )
}
