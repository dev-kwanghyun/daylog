export interface ReportHeaderProps {
  dateLabel: string
  leaveTime?: string
  total?: number
  isLoading?: boolean
  onRefresh: () => void
  onDaily: () => void
  isDailyDisabled?: boolean
}
