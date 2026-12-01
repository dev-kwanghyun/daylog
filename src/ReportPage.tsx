import { useCallback, useEffect, useRef, useState } from 'react'
import type { Report, Settings, Summary } from '@shared/types'
import { DailyReportDialog } from '@/components/DailyReportDialog'
import { ReportHeader } from '@/components/ReportHeader'
import { SourceSection } from '@/components/SourceSection'
import { SourceStat } from '@/components/SourceStat'
import { SummaryPanel } from '@/components/SummaryPanel'
import { formatDailyReport } from '@/daily/format'
import { SOURCES } from '@/sources'

const todayLabel = () =>
  new Date().toLocaleDateString('ko-KR', { month: 'long', day: 'numeric', weekday: 'short' })

export function ReportPage() {
  const [settings, setSettings] = useState<Settings | null>(null)
  const [report, setReport] = useState<Report | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [summary, setSummary] = useState<Summary | null>(null)
  const [isSummarizing, setIsSummarizing] = useState(false)
  const [dialogText, setDialogText] = useState<string | null>(null)
  const requestId = useRef(0)

  const summarize = useCallback((next: Report, force = false) => {
    const id = ++requestId.current
    setIsSummarizing(true)
    void window.daylog
      .summarize(next, force)
      .catch((e: unknown): Summary => ({ text: null, error: e instanceof Error ? e.message : String(e) }))
      .then((result) => {
        if (id !== requestId.current) return
        setSummary(result)
        setIsSummarizing(false)
      })
  }, [])

  const refresh = useCallback(() => {
    setIsLoading(true)
    return window.daylog
      .getReport()
      .then((next) => {
        setReport(next)
        summarize(next)
        return next
      })
      .finally(() => setIsLoading(false))
  }, [summarize])

  useEffect(() => {
    void window.daylog.getSettings().then(setSettings)
    void refresh()
  }, [refresh])

  const fallback = report && summary && !summary.text ? formatDailyReport(report) : null
  const reportText = summary?.text ?? fallback

  const bySource = (source: string) => report?.activities.filter((a) => a.source === source)
  const errorOf = (source: string) => report?.errors.find((e) => e.source === source)?.message

  return (
    <div className="dl-stack">
      <ReportHeader
        dateLabel={todayLabel()}
        leaveTime={settings?.leaveTime}
        total={report?.activities.length}
        isLoading={isLoading}
        onRefresh={() => void refresh()}
        onDaily={() => reportText && setDialogText(reportText)}
        isDailyDisabled={!reportText || isSummarizing}
      />
      <SummaryPanel
        text={reportText}
        isLoading={isSummarizing || (isLoading && !summary)}
        fallbackReason={fallback ? summary?.error : undefined}
        onRetry={() => report && summarize(report, true)}
        onOpen={() => reportText && setDialogText(reportText)}
      />
      <nav className="dl-stats" aria-label="출처별 건수">
        {SOURCES.map((meta) => (
          <SourceStat
            key={meta.source}
            meta={meta}
            count={bySource(meta.source)?.length}
            isFailed={!!errorOf(meta.source)}
          />
        ))}
      </nav>
      {SOURCES.map((meta) => (
        <SourceSection
          key={meta.source}
          meta={meta}
          activities={bySource(meta.source)}
          error={errorOf(meta.source)}
        />
      ))}
      <DailyReportDialog text={dialogText} onClose={() => setDialogText(null)} />
    </div>
  )
}
