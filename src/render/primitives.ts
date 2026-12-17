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
  const k = h * (1 - s.viewMorph)
  return { x: x + (x - CX) * k * 0.004, y: y + (y - CY) * k * 0.002 - k * 0.4 }
}
export function line(c: C, pts: Point[], color: string, w: number) {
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
export function box(c: C, x: number, y: number, w: number, h: number, r: number, fill: string) {
  c.beginPath()
  c.roundRect(x, y, w, h, r)
  c.fillStyle = fill
  c.fill()
}
export function text(c: C, t: string | number, x: number, y: number, color: string, size = 10) {
  c.fillStyle = color
  c.font = `600 ${size}px system-ui`
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillText(String(t), x, y)
}
export function shadow(c: C, s: Scene, h: number, draw: () => void) {
  const k = 1 - s.viewMorph
  if (k <= 0) return
  c.save()
  c.globalAlpha = 0.38 * Math.min(1, k * 2)
  c.shadowColor = '#000'
  c.shadowBlur = 9 * k
  c.translate(h * k * 0.35, h * k * 0.5)
  draw()
  c.restore()
}
