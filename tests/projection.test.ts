import { expect, test } from 'vitest'
import { unproject } from '../src/input/projection'
import { HOLES } from '../src/sim/breadboard'

test.each([
  [390, 357, 0.84, 0.76],
  [900, 480, 1.86, 0.46],
  [390, 357, 2.18, 0.76],
])('pointer mapping across the tilted stage at width %i and height %i, scale %f', (w, h, s, u) => {
  const view = { x: w / 2 - 155 * s + 18, y: h / 2 - 237 * s * u - 22, s }
  const angle = (16 * Math.PI) / 180
  for (const point of HOLES) {
    const y = view.y + point.y * s * u - h / 2
    const factor = 1 - (y * Math.sin(angle)) / (h * 3.7)
    const xScreen = w / 2 + (view.x + point.x * s - w / 2) / factor
    const yScreen = h / 2 + (y * Math.cos(angle)) / factor
    const { wx, wy } = unproject(xScreen, yScreen, w, h, view, u)
    expect(wx).toBeCloseTo(point.x, 7)
    expect(wy).toBeCloseTo(point.y, 7)
  }
})
