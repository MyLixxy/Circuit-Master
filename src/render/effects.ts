import type { Orbit } from './workshop'
import { C, Scene, clamp, glow, TAU, line, lift } from './primitives'
import { frame } from './components'

export function effects(c: C, s: Scene, lab: Orbit) {
  const led = frame(s.parts.find((p) => p.type === 'led')!)
  const o = lab?.elevated(led.x, led.y, 26) ?? lift(led.x, led.y, 34, s)
  const u = lab ? 1 : s.compression
  c.save()
  c.translate(o.x, o.y)
  c.scale(1, 1 / u)
  if ((s.brightness || s.flash) && !s.snap) {
    c.save()
    c.globalCompositeOperation = 'lighter'
    c.globalAlpha = s.flash ? 1 : s.brightness * (0.3 + 0.1 * Math.sin(s.time * 4))
    glow(c, 0, -6, 42, '#ff642a')
    if (s.flash) {
      for (let i = 0; i < 14; i++) {
        c.rotate(2.4)
        glow(c, 26 + 12 * Math.sin(i), 0, 4, '#ffb62d')
      }
    }
    c.restore()
  }
  const t = (s.time - s.victory) / 1.7
  if (t >= 0 && t < 1) {
    for (let i = 0; i < 34; i++) {
      const angle = i * 2.4,
        speed = 55 + 50 * Math.sin(27 * i)
      c.save()
      c.globalAlpha = 1 - t * t
      c.translate(Math.sin(angle) * speed * t * 2, Math.cos(angle) * speed * t + 100 * t * t - 85 * t)
      c.rotate(angle + 6 * t)
      c.fillStyle = ['#ffcd36', '#fffeca', '#49eeba'][i % 3]
      c.fill(new Path2D('M0 -5 L1 -1 L4 0 L1 1 L0 5 L-1 1 L-4 0 L-1 -1Z'))
      c.restore()
    }
  }
  c.restore()
  if (s.overload) {
    const f = frame(s.parts.find((p) => p.type === 'resistor')!),
      r = lab?.elevated(f.x, f.y, 13) ?? lift(f.x, f.y, 14, s)
    c.save()
    c.translate(r.x, r.y)
    c.scale(1, 1 / u)
    glow(c, 0, 0, 39, '#ff5a0088')
    for (let i = -1; i <= 1; i++)
      line(
        c,
        Array.from({ length: 14 }, (_, j) => ({
          x: i * 14 + 3 * Math.sin(j * 0.65 + s.time * 8 + i),
          y: -10 - j * 2,
        })),
        '#ff782f9a',
        1.7,
      )
    c.restore()
  }
  for (const q of s.smoke) {
    c.save()
    c.globalAlpha = clamp(1 - q.age / 2)
    glow(c, q.x, q.y, 10 + q.age * 12, '#362c45ce')
    glow(c, q.x - 2, q.y - 6, 7 + q.age * 11, '#dad9ddaa')
    c.restore()
  }
  const age = s.time - s.pulse
  if (s.selected && (age < 0.42 || s.drag)) {
    for (const h of s.selected.ends) {
      c.save()
      const pt = lab?.elevated(h.x, h.y) ?? h
      c.translate(pt.x, pt.y)
      c.scale(1, 1 / u)
      c.globalAlpha = s.drag ? 1 : clamp(1 - age / 0.42)
      c.beginPath()
      c.arc(0, 0, 9 + clamp(age / 0.42) * 7, 0, TAU)
      c.strokeStyle = '#006978'
      c.lineWidth = 3
      c.stroke()
      c.strokeStyle = '#93fff2'
      c.lineWidth = 1.6
      c.stroke()
      c.restore()
    }
  }
}
