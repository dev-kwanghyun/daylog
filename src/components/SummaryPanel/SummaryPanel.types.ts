export interface SummaryPanelProps {
  text: string | null
  isLoading: boolean
  fallbackReason?: string
  onRetry: () => void
  onOpen: () => void
}
