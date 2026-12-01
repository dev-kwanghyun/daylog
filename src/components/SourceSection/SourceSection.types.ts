import type { Activity } from '@shared/types'
import type { SourceMeta } from '@/sources'

export interface SourceSectionProps {
  meta: SourceMeta
  activities?: Activity[]
  error?: string
}
