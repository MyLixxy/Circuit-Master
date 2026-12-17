import { C, Scene, oval, glow, box, gradient as g, line } from './primitives'

export function capsule(c: C, s: Scene, on: number) {
  c.save()
  c.translate(6, 15)
  c.scale(1, 0.57)
  glow(c, 0, 0, 33, '#440b21c9')
  oval(c, 5, 0, 18, 10, '#6c0e2355')
  c.restore()
  const dark = s.burnt && !s.flash
  const resin = g(c, -16, 0, 32, 0, '#700426', '#ff3a29', '#e61423', '#860323', '#ff4c1c')
  oval(c, 0, 7, 18, 7, dark ? '#1c1824' : resin)
  oval(c, 0, 4, 18, 7, dark ? '#563e40' : '#ff7452')
  oval(c, 0, 4, 16, 6, dark ? '#25222b' : '#8e0a19')
  const glass = new Path2D('M-15 4 V-8 A15 15 0 0 1 15 -8 V4 C15 12 -15 12 -15 4')
  c.fillStyle = dark ? '#312631' : resin
  c.fill(glass)
  c.save()
  c.clip(glass)
  if (!dark) {
    glow(c, -5, -12, 20, '#ff8833cc')
    const metal = g(c, -8, 0, 16, 0, '#6e1020', '#ff9f55', '#91202b', '#f28e59', '#5c0c1a')
    box(c, -7, -6, 3.8, 16, 1, metal)
    box(c, 3, -6, 5, 16, 1, metal)
    c.fillStyle = metal
    c.fill(new Path2D('M-2 -9 H10 L7 -3 H2Z'))
    line(
      c,
      [
        { x: -5, y: -5 },
        { x: -3, y: -11 },
        { x: 4, y: -8 },
      ],
      '#ffce8d',
      0.85,
    )
    oval(c, 4, -8, 6, 1.6, '#ffb745')
    box(
      c,
      -16,
      -24,
      32,
      34,
      1,
      g(c, -16, 0, 32, 0, '#ffca8466', '#ff160720', '#ff301742', '#7b00135f', '#ff714587'),
    )
  } else {
    line(
      c,
      [
        { x: 4, y: -22 },
        { x: -3, y: -11 },
        { x: 3, y: -8 },
        { x: -3, y: 6 },
      ],
      '#0b0916',
      2,
    )
  }
  c.restore()
  if (on) {
    c.save()
    c.globalAlpha *= on
    glow(c, 0, -6, s.flash ? 96 : 63, '#ff180069')
    glow(c, 0, -6, 28, '#ff3200ba')
    c.globalCompositeOperation = 'lighter'
    glow(c, 0, -7, 17, '#ff9928')
    glow(c, 0, -7, 12, '#fffec8')
    oval(c, 0, -7, 4.5, 4.5, '#fffed0')
    c.restore()
  }
  c.save()
  c.translate(-7, -15)
  c.rotate(-0.8)
  oval(c, 0, 0, 5.5, 2.4, dark ? '#ffe7bf44' : '#fffcdeea')
  c.restore()
  oval(c, -11, -5, 1.3, 5, '#ffffff77')
  oval(c, 11, -8, 1, 8, '#ffc67966')
  oval(c, -8, 7, 5, 0.8, '#ffe6bf99')
}
