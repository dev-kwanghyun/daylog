import type { SVGAttributes } from 'react'

export interface PixelIconProps extends SVGAttributes<SVGSVGElement> {
  pattern: string[]
  color?: string
  pixel?: number
}
