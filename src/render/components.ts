import { C, Scene, Part, CX, TAU, schem, lerp, lift, line, dot, box, text, shadow } from './primitives'
function bands(r: number) {
  const brown = '#7a4320',
    red = '#bb2721'
  return [
    ...(r === 100 ? [brown, '#171717', brown] : r === 390 ? ['#ee7d18', '#eee', brown] : [red, red, red]),
    '#c9a43a',
  ]
}
export function wirePoints(p: Part, s: Scene) {
  const [A, B] = p.ends,
    t = schem(s),
    mx = (A.x + B.x) / 2,
    my = (A.y + B.y) / 2,
    k = 1 - s.viewMorph
  const q = { x: mx + ((mx - CX) * 0.3 + 12) * k, y: my - 48 * k }
  return Array.from({ length: 25 }, (_, i) => {
    const u = i / 24,
      v = 1 - u
    const bx = v * v * A.x + 2 * v * u * q.x + u * u * B.x,
      by = v * v * A.y + 2 * v * u * q.y + u * u * B.y
    const ox = u < 0.5 ? A.x : lerp(A.x, B.x, u * 2 - 1),
      oy = u < 0.5 ? lerp(A.y, B.y, u * 2) : B.y
    return { x: lerp(bx, ox, t), y: lerp(by, oy, t) }
  })
}
export function drawWire(c: C, s: Scene, p: Part) {
  const pts = wirePoints(p, s),
    a = schem(s)
  shadow(c, s, 24, () => line(c, pts, '#000', 5))
  c.save()
  c.globalAlpha = 1 - a
  for (const h of p.ends) {
    box(c, h.x - 5, h.y - 5, 10, 10, 3, '#2b2f31')
    dot(c, h.x, h.y, 2, '#cfd6d8')
  }
  line(c, pts, '#00000055', 8)
  line(c, pts, p.color, 6)
  c.translate(-1, -1.5)
  line(c, pts.slice(2, -2), '#ffffff99', 1.5)
  c.restore()
  c.save()
  c.globalAlpha = a
  line(c, pts, '#dfe8e6', 1.8)
  c.restore()
}
export function frame(p: Part) {
  const [A, B] = p.ends
  return {
    x: (A.x + B.x) / 2,
    y: (A.y + B.y) / 2,
    L: Math.hypot(B.x - A.x, B.y - A.y),
    ang: Math.atan2(B.y - A.y, B.x - A.x),
  }
}
export function drawResistor(c: C, s: Scene, p: Part) {
  const f = frame(p),
    a = schem(s),
    o = lift(f.x, f.y, 14, s),
    len = Math.min(58, f.L * 0.7)
  const at = (x: number, y: number, fn: () => void) => {
    c.save()
    c.translate(x, y)
    c.rotate(f.ang)
    fn()
    c.restore()
  }
  shadow(c, s, 14, () => {
    c.translate(f.x, f.y)
    c.rotate(f.ang)
    box(c, -len / 2, -9, len, 18, 8, '#000')
  })
  c.save()
  c.globalAlpha = 1 - a
  const leads = [p.ends[0], o, p.ends[1]]
  line(c, leads, '#687276', 4)
  line(c, leads, '#e8eef0', 1.5)
  at(o.x, o.y, () => {
    if (s.overload) {
      c.shadowColor = '#ff7a1a'
      c.shadowBlur = 22 + 6 * Math.sin(s.time * 9)
    }
    box(c, -len / 2, -9, len, 18, 8, s.scorched ? '#553425' : '#d3b27e')
    c.shadowBlur = 0
    bands(s.ohms).forEach((col, i) => box(c, len * [-0.32, -0.15, 0.02, 0.28][i], -9, len * 0.09, 18, 1, col))
    box(c, -len / 2 + 4, -6, len - 8, 3, 2, '#ffffff66')
    if (s.overload) box(c, -len / 2, -9, len, 18, 8, '#ff6a0044')
  })
  if (s.overload)
    for (let i = -1; i < 2; i++)
      line(
        c,
        Array.from({ length: 8 }, (_, j) => ({
          x: o.x + i * 14 + 3 * Math.sin(j + s.time * 8 + i),
          y: o.y - 12 - j * 4,
        })),
        '#ffb06a44',
        1.5,
      )
  c.restore()
  c.save()
  c.globalAlpha = a
  at(f.x, f.y, () => {
    const h = f.L / 2,
      z = Math.min(24, h * 0.7)
    line(
      c,
      [
        [-h, 0],
        [-z, 0],
        ...[-7, 7, -7, 7, -7, 7].map((y, i) => [-z + (z * (2 * i + 1)) / 6, y]),
        [z, 0],
        [h, 0],
      ].map(([x, y]) => ({ x, y })),
      '#dfe8e6',
      1.8,
    )
  })
  text(c, 'R1 ' + s.ohms + ' Ω', f.x, f.y - 16, '#dfe8e6')
  c.restore()
}
export function drawLED(c: C, s: Scene, p: Part) {
  const f = frame(p),
    a = schem(s),
    o = lift(f.x, f.y, 34, s)
  const on = s.flash ? 1 : s.brightness
  shadow(c, s, 30, () => dot(c, f.x, f.y, 15, '#000'))
  if (on) {
    const R = (s.flash ? 70 : 48) * (1 - a * 0.5),
      g = c.createRadialGradient(o.x, o.y, 4, o.x, o.y, R)
    g.addColorStop(0, `rgba(255,${s.flash ? 170 : 50},40,${0.8 * on})`)
    g.addColorStop(1, 'rgba(255,30,20,0)')
    dot(c, o.x, o.y, R, g)
  }
  c.save()
  c.globalAlpha = 1 - a
  for (const h of p.ends) {
    line(c, [h, o], '#687276', 4)
    line(c, [h, o], '#e8eef0', 1.5)
  }
  c.translate(o.x, o.y)
  c.rotate(f.ang)
  const g = c.createRadialGradient(-4, -5, 1, 0, 0, 16)
  g.addColorStop(0, on ? '#ffd2bd' : '#f0837a')
  g.addColorStop(0.55, on ? '#ff2d20' : '#b51f24')
  g.addColorStop(1, on ? '#c4100c' : '#651015')
  c.beginPath()
  c.arc(0, 0, 15.5, 0.6, TAU - 0.6)
  c.closePath()
  c.fillStyle = s.burnt && !s.flash ? '#272124' : g
  c.fill()
  c.strokeStyle = '#ff8a8077'
  c.lineWidth = 1.5
  c.stroke()
  c.rotate(-f.ang)
  dot(c, -5, -6, 3.5, '#fffd')
  dot(c, 1, -9, 1.5, '#fff9')
  c.restore()
  for (const [i, h] of p.ends.entries()) {
    c.save()
    c.globalAlpha = 1 - a
    text(c, '+−'[i], h.x, h.y + 13, '#8a3b35', 13)
    c.restore()
  }
  c.save()
  c.globalAlpha = a
  c.translate(f.x, f.y)
  c.rotate(f.ang)
  const ink = '#dfe8e6'
  line(
    c,
    [
      { x: -f.L / 2, y: 0 },
      { x: f.L / 2, y: 0 },
    ],
    ink,
    1.8,
  )
  line(
    c,
    [
      { x: -8, y: -9 },
      { x: 8, y: 0 },
      { x: -8, y: 9 },
      { x: -8, y: -9 },
    ],
    ink,
    1.8,
  )
  line(
    c,
    [
      { x: 8, y: -9 },
      { x: 8, y: 9 },
    ],
    ink,
    2.2,
  )
  for (const x of [-4, 5])
    line(
      c,
      [
        { x, y: -12 },
        { x: x + 8, y: -22 },
        { x: x + 3, y: -21 },
        { x: x + 8, y: -22 },
        { x: x + 7, y: -17 },
      ],
      on ? '#ff6a55' : ink,
      1.4,
    )
  c.rotate(-f.ang)
  text(c, 'D1', 0, 20, ink)
  c.restore()
}
