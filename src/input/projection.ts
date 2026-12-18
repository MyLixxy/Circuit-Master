import type { Scene } from '../render/primitives'
export const tilt = (16 * Math.PI) / 180
export const distance = 3.7
// CSS perspective is centered on the untransformed stage.
export function unproject(px: number, py: number, w: number, h: number, v: Scene['view'], compression: number) {
  const y = py - h / 2
  const z = Math.sin(tilt) / (h * distance)
  const dy = y / (Math.cos(tilt) + y * z)
  px = w / 2 + (px - w / 2) * (1 - dy * z)
  py = h / 2 + dy
  return { px, py, wx: (px - v.x) / v.s, wy: (py - v.y) / (v.s * compression) }
}

// Distance to a projected body or plug, including its ends, at any camera angle.
export function targetDistance(x: number, y: number, a: { x: number; y: number }, b = a) {
  const dx = b.x - a.x,
    dy = b.y - a.y
  const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy || 1)))
  return Math.hypot(x - a.x - t * dx, y - a.y - t * dy)
}
