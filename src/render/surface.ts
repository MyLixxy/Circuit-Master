import { RAIL, COLY, HOLES, rowX } from '../sim/breadboard'
import type { Point } from '../types'
import { C, Scene, schem, line, dot, box, text, clamp, gradient as g } from './primitives'
import { chassis, contacts, trim } from './chassis'

function bench(c: C) {
  box(c, -1, 0, 362, 454, 11, g(c, 0, 430, 0, 24, '#ffd07f', '#b67552', '#643731'))
  box(c, -1, -5, 362, 453, 11, g(c, 0, 0, 360, 0, '#9c6044', '#ffe099', '#9d6456', '#c78751'))
  box(c, -1, -7, 362, 452, 11, g(c, 0, 0, 360, 160, '#fffce8', '#eebd83', '#a97557'))
  box(c, 1, -4, 358, 444, 10, g(c, 0, 0, 294, 448, '#fffbd7', '#ffe4ad', '#ffefcb', '#ebbe91', '#ffdcab'))
  for (const [y, h] of [
    [-4, 69],
    [68, 145],
    [236, 144],
    [383, 59],
  ]) {
    box(c, 1, y, 358, h, 7, g(c, 0, y, 0, h, '#ffffeb66', '#ffdeb000', '#a3503228'))
    box(c, 5, y, 350, 1.8, 1, '#fffce3bb')
    box(c, 4, y + h - 2, 352, 2, 1, '#85432677')
  }
  box(c, 1, 211, 358, 24, 3, g(c, 0, 211, 0, 24, '#c78356', '#68312a', '#985434', '#e6a572', '#fff3c6'))
  for (let x = 5; x < 358; x += 13) box(c, x, 214, 2, 15, 1, '#421c202b')
  for (const [n, y] of Object.entries(RAIL)) {
    const col = n[1] == '+' ? '#d23b27' : '#1263b0'
    box(c, 28, y + (n[1] == '+' ? -11 : 9), 306, 2, 1, col)
    text(c, n[1], 347, y, col, 14)
  }
  for (const h of HOLES) {
    const { x, y } = h
    box(c, x - 6, y - 6, 12, 14, 2.6, '#fff8d5')
    box(c, x - 6, y - 7, 12, 13, 2.5, g(c, x - 5, y - 6, 6, 13, '#7f4838', '#c08b66', '#fcd694'))
    box(c, x - 4, y - 4.8, 8, 9.6, 1.5, g(c, 0, y - 4, 0, 9, '#130f20', '#302132', '#674130'))
    box(c, x - 3, y + 2, 6, 1, 0.5, '#ffc5737a')
  }
  // Warm spill from the left lamp and a cooler reflected rim.
  box(c, 1, -4, 358, 446, 10, g(c, 5, 10, 345, 335, '#ffed8326', '#ffffff00', '#86252413', '#47387928'))
  for (let r = 0; r < 12; r++) for (const y of [76, 373]) text(c, r + 1, rowX(r), y, '#794b30', 8)
  COLY.forEach((y, i) => {
    for (const x of [15, 345]) text(c, 'ABCDEFGHIJ'[i], x, y, '#754231', 9)
  })
}

function copper(c: C) {
  box(c, 0, -5, 360, 450, 10, g(c, 0, 0, 330, 426, '#143d52', '#081d32', '#0e4252'))
  for (const y of Object.values(RAIL))
    box(c, 28, y - 8, 306, 16, 5, g(c, 0, y - 8, 0, 16, '#ffe79a', '#ee8e41', '#91361e'))
  for (let r = 0; r < 12; r++) {
    const x = rowX(r)
    for (const y of [94, 250])
      box(c, x - 8, y - 10, 16, 124, 5, g(c, x - 8, 0, 16, 0, '#b95225', '#ffcc70', '#e0813a', '#873121'))
    for (const y of [74, 375]) text(c, r + 1, x, y, '#87dee7')
  }
  for (const h of HOLES) {
    dot(c, h.x, h.y, 6.4, '#ffde92')
    dot(c, h.x, h.y, 5, '#151429')
    dot(c, h.x, h.y, 2, '#72b9bf')
  }
  COLY.forEach((y, i) => text(c, 'ABCDEFGHIJ'[i], 15, y, '#8ae9f1'))
  text(c, 'ISOLATION GAP', 180, 224, '#8ae9f1', 11)
}
function blueprint(c: C) {
  box(c, 0, -5, 360, 450, 12, g(c, 0, 0, 360, 445, '#10344f', '#092238', '#123b56'))
  for (let i = 0; i < 17; i++) box(c, 5, i * 26 + 16, 350, 1, 0, '#71e6ff1a')
  for (let i = 0; i < 14; i++) box(c, rowX(i - 1), 0, 0.6, 440, 0, '#71e6ff1a')
  for (const h of HOLES) dot(c, h.x, h.y, 1.6, '#7feaff3d')
}
export function surface(c: C, s: Scene) {
  chassis(c)
  bench(c)
  c.save()
  c.globalAlpha = clamp(s.viewMorph * 2)
  if (c.globalAlpha) copper(c)
  c.globalAlpha = schem(s)
  if (c.globalAlpha) blueprint(c)
  c.restore()
  contacts(c)
  trim(c)
}
export function drawTraces(c: C, s: Scene) {
  const a = schem(s),
    ink = '#96faff'
  if (!a) return
  c.save()
  c.globalAlpha = a
  box(c, 1, 14, 29, 46, 3, '#0b253b')
  line(
    c,
    [
      { x: 12, y: 26 },
      { x: 12, y: 33 },
    ],
    ink,
    2,
  )
  box(c, 3, 32, 19, 2, 0, ink)
  box(c, 7, 39, 11, 4, 0, ink)
  line(
    c,
    [
      { x: 12, y: 42 },
      { x: 12, y: 48 },
    ],
    ink,
    2,
  )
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

export function measurements(c: C, s: Scene) {
  if (!schem(s) || s.parts.some((p) => p.ends.some((h) => h.y > 215))) return
  c.save()
  c.globalAlpha = schem(s)
  box(c, 17, 259, 326, 139, 12, '#041726b5')
  box(c, 24, 267, 312, 2, 1, '#478bab')
  for (const [i, name] of ['V1 · SUPPLY', 'R1 · DROP', 'D1 · LED'].entries()) {
    const x = 77 + 104 * i
    text(c, name, x, 306, '#99dcff', 10)
    text(c, s.voltages[i].toFixed(3) + ' V', x, 351, i === 2 ? '#ff9372' : '#ffdf96', 17)
    if (i < 2) box(c, x + 52, 286, 1, 91, 0, '#3e687f')
  }
  c.restore()
}
