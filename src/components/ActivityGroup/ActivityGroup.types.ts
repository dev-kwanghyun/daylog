import type { Activity } from '@shared/types'

export interface ActivityGroupProps {
  name: string
  activities: Activity[]
  defaultOpen?: boolean
}
