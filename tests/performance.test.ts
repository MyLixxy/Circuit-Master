import { expect, test } from 'vitest'
import { frameGate, summary } from '../src/render/performance'

test.each([
  [0, 165, 165],
  [144, 60, 60],
  [144, 120, 120],
  [144, 144, 144],
  [144, 165, 144],
  [60, 144, 60],
  [60, 90, 60],
])('target %i on %i Hz accepts %i ticks per second', (target, hz, expected) => {
  const due = frameGate(target)
  const ticks = Array.from({ length: hz * 10 }, (_, i) => Math.round(i * 10000 / hz) / 10)
  expect(ticks.filter(due)).toHaveLength(expected * 10)
})

test('a stall does not schedule a catch-up burst', () => {
  const due = frameGate(60)
  expect([0, 8, 999, 1007, 1016].filter(due)).toEqual([0, 999, 1016])
})

test('time-weighted rate and nearest-rank percentile include long intervals', () => {
  const intervals = [100, 20, ...Array(18).fill(10)]
  expect(summary(intervals, 300)).toEqual({ fps: 20000 / 300, mean: 15, p95: 20, worst: 100 })
  expect(intervals[0]).toBe(100)
})
