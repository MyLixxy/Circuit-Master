import { C, gradient as g, box, oval, bolt, gold, text, line, dot, glow } from './primitives'

export function chassis(c: C) {
  const brass = gold(c, -62, 432)
  c.save()
  c.shadowBlur = 24
  c.shadowColor = '#140718dd'
  c.shadowOffsetY = 12
  box(c, -61, 6, 435, 475, 21, '#160f1c')
  c.restore()
  box(c, -63, -6, 436, 481, 19, g(c, -63, 0, 436, 0, '#141730', '#3a3344', '#1b1321', '#4d3d47', '#181124'))
  box(c, -63, -12, 436, 479, 18, brass)
  box(c, -64, -17, 438, 481, 18, g(c, 0, 429, 0, 34, '#27304a', '#465365', '#0c162e'))
  box(c, -64, -18, 438, 475, 18, g(c, -64, 0, 400, 360, '#ffe28b', '#b35324', '#ffd581', '#a76032', '#ffe2a0'))
  box(c, -62, -16, 434, 471, 17, g(c, 0, -16, 95, 440, '#93abba', '#314560', '#14233e', '#273955', '#577187'))
  box(c, -59, -10, 428, 461, 15, g(c, 0, -10, 350, 450, '#4f6b7c', '#162c43', '#182035', '#334860'))
  box(c, -5, -6, 370, 456, 14, '#090f1c')
  for (const x of [13, 322]) {
    box(c, x, 440, 24, 39, 4, gold(c, x, 24))
    box(c, x + 1, 445, 22, 9, 2, '#fff6b87e')
    box(c, x + 1, 458, 22, 18, 3, '#62281855')
    bolt(c, x + 12, 467, 4)
  }
  for (const x of [-53, 365]) for (const y of [2, 438]) bolt(c, x, y, 4)
  for (let i = 0; i < 6; i++) box(c, -46, 358 + 9 * i, 25, 5, 2, '#080e1f')
  // Brass-locked glass power cell
  box(c, -54, 92, 41, 250, 9, '#0b1424')
  box(c, -51, 96, 35, 240, 8, g(c, -51, 0, 35, 0, '#97644b', '#301e29', '#0c1623'))
  box(
    c,
    -49,
    113,
    31,
    174,
    12,
    g(c, -49, 0, 31, 0, '#041e50', '#1b8fc5', '#7fedff', '#0986b7', '#10254a', '#23afeb'),
  )
  for (let i = 0; i < 18; i++) box(c, -47, 135 + i * 7, 27, 2, 1, '#05224e55')
  for (const y of [108, 251]) {
    box(c, -50, y, 33, 22, 6, gold(c, -50, 33))
    oval(c, -33.5, y + 2, 16, 5, '#ffe6a1')
    box(c, -49, y + 7, 31, 2, 1, '#7938157a')
  }
  box(c, -40, 93, 13, 16, 3, gold(c, -40, 13))
  box(c, -45, 128, 4, 121, 2, '#ffffff61')
  oval(c, -33, 189, 14, 26, '#09254b')
  c.fillStyle = '#ffd761'
  c.fill(new Path2D('M-32 169 L-42 192 H-34 L-37 208 L-24 185 H-32 L-26 169Z'))
  text(c, '9V', -33, 299, '#ffe9aa', 14)
}
export function contacts(c: C) {
  for (const y of [26, 48]) {
    const color = y === 26 ? '#fa4828' : '#1a98ef'
    const pts = [
      { x: -33, y: 101 },
      { x: -33, y },
      { x: 37, y },
    ]
    if (y === 48) {
      pts[0].y = 103
      pts[0].x = pts[1].x = -22
    }
    line(c, pts, '#171426', 7)
    line(c, pts, color, 4)
    line(
      c,
      pts.map((p) => ({ x: p.x - 1, y: p.y - 1 })),
      '#ffffff92',
      1,
    )
    dot(c, 37, y, 7, '#2b2022')
    bolt(c, 37, y, 5)
  }
}
export function indicator(c: C, power: boolean) {
  dot(c, -33, 321, 7, '#030c20')
  dot(c, -33, 321, 5, power ? '#86ffad' : '#384759')
  if (power) glow(c, -33, 321, 21, '#32ff9599')
}

export function trim(c: C) {
  // Recessed front catch with enameled lightning insignia.
  box(c, 70, 453, 220, 12, 5, '#111425')
  box(c, 74, 454, 212, 6, 3, gold(c, 74, 212))
  for (const x of [57, 293]) for (let i = 0; i < 3; i++) box(c, x + i * 4, 454, 2, 11, 1, '#0e1422')
  box(c, 160, 445, 40, 31, 7, gold(c, 160, 40))
  box(c, 162, 447, 36, 26, 6, g(c, 0, 447, 0, 26, '#231120', '#92411a', '#372124'))
  glow(c, 180, 457, 18, '#ff9529a0')
  c.fillStyle = '#ffe895'
  c.fill(new Path2D('M180 448 H186 L181 457 H186 L175 471 L178 461 H173Z'))
}
