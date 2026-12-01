import { nativeImage } from 'electron'

const ACORN = [
  '................',
  '.......#........',
  '.......#........',
  '...##########...',
  '..############..',
  '..############..',
  '...##########...',
  '....#......#....',
  '....#......#....',
  '....#......#....',
  '.....#....#.....',
  '......#..#......',
  '.......##.......',
  '................',
  '................',
  '................',
]

export function createTrayIcon() {
  const scale = 2
  const size = ACORN.length * scale
  const buffer = Buffer.alloc(size * size * 4)
  ACORN.forEach((row, y) => {
    ;[...row].forEach((cell, x) => {
      if (cell !== '#') return
      for (let dy = 0; dy < scale; dy++) {
        for (let dx = 0; dx < scale; dx++) {
          const i = ((y * scale + dy) * size + (x * scale + dx)) * 4
          buffer[i + 3] = 255
        }
      }
    })
  })
  const image = nativeImage.createFromBitmap(buffer, { width: size, height: size, scaleFactor: scale })
  image.setTemplateImage(true)
  return image
}
