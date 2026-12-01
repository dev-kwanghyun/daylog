import type { DaylogApi } from '@shared/types'

declare global {
  interface Window {
    daylog: DaylogApi
  }
}
