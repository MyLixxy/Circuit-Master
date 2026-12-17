import {
  C,
  Scene,
  Part,
  schem,
  lerp,
  lift,
  line,
  box,
  text,
  gradient as g,
  gold,
  glow,
  oval,
} from './primitives'
import { capsule } from './diode'

function bands(r: number) {
  const brown = '#7a4320',
    red = '#bb2721'
  return [
    ...(r === 100 ? [brown, '#171717', brown] : r === 390 ? ['#ee7d18', '#eee', brown] : [red, red, red]),
    '#c9a43a',
  ]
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
export function wirePoints(p: Part, s: Scene) {
  const [a, b] = p.ends,
    dir = p.id === 'W1' ? 1 : -1
  const angle = schem(s)
  const arch = 18 / s.compression
  const side = dir * Math.min(41, frame(p).L * 0.56)
  return Array.from({ length: 41 }, (_, i) => {
    const u = i / 40,
      v = 1 - u,
      t = u * u * (3 - 2 * u)
    const x = lerp(a.x, b.x, t) + 3 * u * v * side
    const y = lerp(a.y, b.y, t) - 3 * u * v * arch - 10
    return { x: lerp(x, lerp(a.x, b.x, u), angle), y: lerp(y, lerp(a.y, b.y, u), angle) }
  })
}
export function drawWire(c: C, s: Scene, p: Part) {
  const pts = wirePoints(p, s),
    a = schem(s),
    red = p.id === 'W1'
  c.save()
  c.globalAlpha = 1 - a
  for (const h of p.ends) {
    oval(c, h.x + 2, h.y + 1, 10, 8, '#48152155')
    box(c, h.x - 6, h.y - 12, 12, 17, 4, gold(c, h.x - 6, 12))
    box(c, h.x - 7, h.y - 14, 14, 13, 4, g(c, h.x - 7, 0, 14, 0, '#101328', '#46556b', '#171528', '#0e1324'))
    oval(c, h.x, h.y - 12, 6.6, 4, '#788192')
    box(c, h.x - 5, h.y - 6, 10, 2, 1, '#a6a9ad')
  }
  c.scale(1, 1 / s.compression)
  const path = pts.map((q) => ({ x: q.x, y: q.y * s.compression }))
  c.save()
  c.translate(4, 11)
  c.shadowColor = '#32132b'
  c.shadowBlur = 7
  line(c, path, '#1e0c1f50', 7)
  c.restore()
  const colors = red
    ? ['#6a0d17', '#c21817', '#fc3921', '#ff7961', '#ffe0bf']
    : ['#062151', '#144ca9', '#1681f6', '#68cfff', '#d1fcff']
  for (const [i, w] of [8, 7, 5.7, 3, 1].entries()) {
    line(c, path, colors[i], w)
    c.translate(-0.4, -0.48)
  }
  c.restore()
  if (a) {
    c.save()
    c.globalAlpha = a
    line(c, pts, '#97fbff', 2)
    c.restore()
  }
}

function leads(c: C, p: Part, s: Scene, h: number) {
  const f = frame(p),
    o = lift(f.x, f.y, h, s)
  const u = s.compression
  for (const end of p.ends) {
    const x = end.x,
      y = end.y
    oval(c, x, y + 1, 5, 5, '#331919aa')
    const bend = o.y + (y - f.y) * 0.54
    const dir = Math.sign(o.x - x)
    const path = [end, { x, y: bend + 3 }, { x: x + 1 * dir, y: bend + 1 }, { x: x + 3 * dir, y: bend }, o]
    line(
      c,
      path.map((q) => ({ x: q.x + 2, y: q.y + 4 })),
      '#4a1b2340',
      5,
    )
    line(c, path, '#483333', 4.1)
    line(c, path, '#9ca7ae', 3)
    line(
      c,
      path.map((v) => ({ x: v.x - 0.6, y: v.y - 1 })),
      '#fffde1',
      1.3,
    )
  }
  c.translate(o.x, o.y)
  c.scale(1, 1 / u)
  return f
}

export function drawResistor(c: C, s: Scene, p: Part) {
  const a = schem(s)
  c.save()
  c.globalAlpha = 1 - a
  const f = leads(c, p, s, 14)
  c.rotate(f.ang)
  const len = Math.min(62, f.L * 0.68)
  c.scale(len / 62, 1)
  c.save()
  c.translate(5, 10)
  c.shadowColor = '#4f1623'
  c.shadowBlur = 8
  box(c, -31, -8, 62, 17, 8, '#4c1a2266')
  c.restore()
  for (const x of [-30, 30]) box(c, x - 2, -5, 4, 10, 1, g(c, 0, -5, 0, 10, '#fffce2', '#7f858d', '#422521'))
  const profile = new Path2D(
    'M-31 0 Q-31 -14 -21 -11 Q-10 -8 0 -9 Q10 -8 21 -11 Q31 -14 31 0 Q31 14 21 11 Q10 8 0 9 Q-10 8 -21 11 Q-31 14 -31 0',
  )
  c.fillStyle = s.scorched
    ? '#5e392e'
    : g(c, 0, -11, 0, 22, '#ca733b', '#ffeabe', '#ffcb75', '#c27130', '#653225')
  c.fill(profile)
  c.strokeStyle = '#733822'
  c.lineWidth = 0.6
  c.stroke(profile)
  c.clip(profile)
  bands(s.ohms).forEach((color, i) => {
    c.save()
    c.translate([-21, -10, 1, 19][i], 0)
    c.fillStyle = color
    c.fill(new Path2D('M0 -12 Q-5 0 0 12 L6 12 Q1 0 6 -12Z'))
    c.restore()
  })
  box(c, -31, -11, 62, 22, 0, g(c, 0, -11, 0, 22, '#2e140f33', '#ffffff85', '#fff0', '#421a1038', '#260811bb'))
  oval(c, -9, -5, 20, 1.2, '#fff9')
  oval(c, -25, -7, 3, 1.5, '#fff9')
  if (s.overload) glow(c, 0, 1, 31, '#ff5400c0')
  c.restore()
  if (!a) return
  c.save()
  c.globalAlpha = a
  c.translate(f.x, f.y)
  c.rotate(f.ang)
  const z = len / 2
  line(
    c,
    [
      [-f.L / 2, 0],
      [-z, 0],
      ...[-9, 9, -9, 9, -9, 9].map((y, i) => [-z + (z * (2 * i + 1)) / 6, y]),
      [z, 0],
      [f.L / 2, 0],
    ].map(([x, y]) => ({ x, y })),
    '#fff3ba',
    2,
  )
  c.rotate(-f.ang)
  text(c, 'R1  ' + s.ohms + ' Ω', 0, -23, '#ffdb7a', 12)
  c.restore()
}
export function drawLED(c: C, s: Scene, p: Part) {
  const a = schem(s),
    on = s.flash ? 1 : s.brightness
  c.save()
  c.globalAlpha = 1 - a
  const f = leads(c, p, s, 34)
  capsule(c, s, on)
  c.restore()
  for (const [i, h] of p.ends.entries()) {
    text(c, '+−'[i], h.x, h.y + 13, s.viewMorph > 0.28 ? '#fff' : '#94251c', 13)
  }
  if (!a) return
  c.save()
  c.globalAlpha = a
  c.translate(f.x, f.y)
  c.rotate(f.ang)
  const ink = '#ffdc82'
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
