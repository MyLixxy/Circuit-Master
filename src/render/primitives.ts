import type { Point, BreadboardHole } from '../types'
export type C = CanvasRenderingContext2D
export type Part = {
  type: 'wire' | 'led' | 'resistor'
  id: string
  color: string
  ends: [BreadboardHole, BreadboardHole]
}
export type Cursor = { px: number; py: number; wx: number; wy: number; label: string }
export interface Scene {
  snap?: { part: Part; from: BreadboardHole[]; at: number }
  voltages: number[]
  target: number
  compression: number
  powered: boolean
  victory: number
  pulse: number
  selected?: Part
  revision: number
  parts: Part[]
  viewMorph: number
  time: number
  view: { s: number; x: number; y: number }
  drag: Cursor | null
  smoke: { x: number; y: number; age: number }[]
  overload: boolean
  scorched: boolean
  burnt: boolean
  flash: boolean
  brightness: number
  ohms: number
  flowing: boolean
}
export const W = 360,
  H = 446,
  CX = 180,
  CY = 223,
  TAU = Math.PI * 2
export const clamp = (v: number) => Math.max(0, Math.min(1, v))
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const schem = (s: Scene) => clamp(s.viewMorph * 2 - 1)
export const lift = (x: number, y: number, h: number, s: Scene) => {
  const k = h * (1 - schem(s))
  return { x: x + (x - CX) * k * 0.0008, y: y + (-k * 0.42) / s.compression }
}
export function line(c: C, pts: Point[], color: string | CanvasGradient, w: number) {
  c.beginPath()
  pts.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)))
  c.strokeStyle = color
  c.lineWidth = w
  c.lineCap = c.lineJoin = 'round'
  c.stroke()
}
export function dot(c: C, x: number, y: number, r: number, fill: string | CanvasGradient) {
  c.beginPath()
  c.arc(x, y, r, 0, TAU)
  c.fillStyle = fill
  c.fill()
}
export function box(
  c: C,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string | CanvasGradient,
) {
  c.beginPath()
  c.roundRect(x, y, w, h, r)
  c.fillStyle = fill
  c.fill()
}
export function text(c: C, t: string | number, x: number, y: number, color: string, size = 10) {
  c.fillStyle = color
  const m = c.getTransform()
  const stretch = Math.min(1.82, Math.abs(m.a / m.d) || 1)
  c.save()
  c.translate(x, y)
  c.scale(1, stretch)
  c.font = `${size}px Nunito,sans-serif`
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillText(String(t), 0, 0)
  c.restore()
}
export function gradient(c: C, x: number, y: number, w: number, h: number, ...colors: string[]) {
  const g = c.createLinearGradient(x, y, x + w, y + h)
  colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v))
  return g
}
export function glow(c: C, x: number, y: number, r: number, color: string) {
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color)
  g.addColorStop(1, color.slice(0, 7) + '00')
  dot(c, x, y, r, g)
}
export function oval(c: C, x: number, y: number, w: number, h: number, fill: string | CanvasGradient) {
  c.beginPath()
  c.ellipse(x, y, w, h, 0, 0, TAU)
  c.fillStyle = fill
  c.fill()
}
export function gold(c: C, x: number, width: number) {
  return gradient(c, x, 0, width, 0, '#853817', '#ffbd4c', '#fff7bd', '#eb8b22', '#8a3818', '#ffcf61')
}
export function bolt(c: C, x: number, y: number, size: number) {
  dot(c, x, y, size + 1, '#140f23')
  dot(c, x, y, size, gradient(c, x - size, y - size, 2 * size, 2 * size, '#fff', '#fdb751', '#69321e'))
  line(
    c,
    [
      { x: x - size * 0.5, y: y + size * 0.5 },
      { x: x + size * 0.5, y: y - size * 0.5 },
    ],
    '#663112',
    size * 0.4,
  )
}
