import type { SourceMeta } from '@/sources'

export interface SourceStatProps {
  meta: SourceMeta
  count?: number
  isFailed?: boolean
}
