import { expect, test } from 'vitest'
import { pixelSize } from '../src/render/boardCanvas'

test('rounds fractional mobile display sizes to whole backing pixels', () => {
  expect(pixelSize(393, 2.75)).toBe(1081)
})
