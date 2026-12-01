import type { PixelIconProps } from './PixelIcon.types'


export function PixelIcon({ pattern, color = 'currentColor', pixel = 3, ...rest }: PixelIconProps) {
  const w = Math.max(...pattern.map((row) => row.length))
  const h = pattern.length
  return (
    <svg
      width={w * pixel}
      height={h * pixel}
      viewBox={`0 0 ${w} ${h}`}
      shapeRendering="crispEdges"
      aria-hidden
      {...rest}
    >
      {pattern.flatMap((row, y) =>
        [...row].map((cell, x) => (cell === '#' ? <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={color} /> : null)),
      )}
    </svg>
  )
}
