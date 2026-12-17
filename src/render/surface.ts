import { RAIL, COLY, HOLES, rowX } from '../sim/breadboard'
import type { Point, BreadboardHole } from '../types'
import { C, Scene, W, H, schem, line, dot, box, text, clamp } from './primitives'
export function drawBreadboard(c: C, s: Scene) {
  const m = s.viewMorph,
    a = m <= 0.5 ? 1 - m * 1.5 : 0.25 * (1 - schem(s))
  if (a <= 0) return
  c.save()
  c.globalAlpha = a
  c.save()
  c.shadowColor = 'rgba(0,0,0,.6)'
  c.shadowBlur = 18
  c.shadowOffsetX = 7
  c.shadowOffsetY = 10
  box(c, 0, 0, W, H, 12, '#e9e5d8')
  c.restore()
  box(c, 3, 3, W - 6, H - 6, 10, '#f3f0e6')
  box(c, 8, 215, W - 16, 18, 4, '#c9c4b4')
  box(c, 8, 229, W - 16, 4, 2, '#fffdf6')
  for (const [n, y] of Object.entries(RAIL)) {
    const d = n[1] == '+' ? -11 : 11,
      col = n[1] == '+' ? '#d8453d' : '#2f6fd0'
    line(
      c,
      [
        { x: 30, y: y + d },
        { x: 336, y: y + d },
      ],
      col,
      1.5,
    )
    text(c, n[1], 348, y, col, 15)
  }
  for (const h of HOLES) {
    box(c, h.x - 5, h.y - 4, 10, 10, 2.5, '#fff')
    box(c, h.x - 5, h.y - 5, 10, 9.5, 2.5, '#8d897c')
    box(c, h.x - 3.5, h.y - 3, 7, 7, 1.5, '#24231f')
  }
  for (let r = 0; r < 12; r++) {
    text(c, r + 1, rowX(r), 75, '#77736a')
    text(c, r + 1, rowX(r), 373, '#77736a')
  }
  COLY.forEach((y, i) => text(c, 'ABCDEFGHIJ'[i], 17, y, '#77736a'))
  c.restore()
}
export function drawCopperStrips(c: C, s: Scene) {
  const a = clamp(s.viewMorph * 2) * (1 - schem(s))
  if (a <= 0) return
  c.save()
  c.globalAlpha = a * 0.85
  for (const y of Object.values(RAIL)) box(c, 29, y - 7, 304, 14, 4, '#b8733a')
  for (let r = 0; r < 12; r++)
    for (const y of [COLY[0], COLY[5]]) {
      box(c, rowX(r) - 8, y - 9, 16, 122, 5, '#c4823f')
      box(c, rowX(r) - 5, y - 7, 3, 118, 1, '#e9b06c')
    }
  for (const h of HOLES) dot(c, h.x, h.y, 3, '#4a2c14')
  c.restore()
}
export function drawTraces(c: C, s: Scene) {
  const a = schem(s),
    ink = '#dfe8e6'
  c.save()
  // feed: battery pads on the bench, cell symbol in the schematic
  c.globalAlpha = 1 - a
  box(c, 3, 17, 19, 40, 4, '#333a3d')
  dot(c, 12, 26, 5, '#e5483f')
  dot(c, 12, 48, 5, '#3b82e0')
  text(c, '9V', 12, 63, '#77736a')
  line(
    c,
    [
      { x: 17, y: 26 },
      { x: rowX(0), y: 26 },
    ],
    '#e5483f',
    3,
  )
  line(
    c,
    [
      { x: 17, y: 48 },
      { x: rowX(0), y: 48 },
    ],
    '#3b82e0',
    3,
  )
  c.globalAlpha = a
  line(
    c,
    [
      { x: 12, y: 26 },
      { x: 12, y: 33 },
    ],
    ink,
    1.8,
  )
  line(
    c,
    [
      { x: 3, y: 33 },
      { x: 21, y: 33 },
    ],
    ink,
    1.8,
  )
  line(
    c,
    [
      { x: 7, y: 40 },
      { x: 17, y: 40 },
    ],
    ink,
    4,
  )
  line(
    c,
    [
      { x: 12, y: 40 },
      { x: 12, y: 48 },
    ],
    ink,
    1.8,
  )
  text(c, '9 V', 14, 63, ink)
  const used: Record<string, Point[]> = {}
  for (const p of s.parts) for (const h of p.ends) (used[h.node] ??= []).push(h)
  if (used['T+']) used['T+'].push({ x: 12, y: 26 })
  else used['T+'] = []
  if (used['T-']) used['T-'].push({ x: 12, y: 48 })
  for (const list of Object.values(used)) {
    if (list.length < 2) continue
    const xs = list.map((h) => h.x),
      ys = list.map((h) => h.y)
    line(
      c,
      [
        { x: Math.min(...xs), y: Math.min(...ys) },
        { x: Math.max(...xs), y: Math.max(...ys) },
      ],
      ink,
      1.8,
    )
    for (const h of list) if (h.x > 20) dot(c, h.x, h.y, 3.5, ink)
  }
  c.restore()
}
