import { C, Scene, Part, Cursor, TAU, line, box, text, lift, W, H } from '../render/primitives'
import { frame } from '../render/components'
import { HOLES } from '../sim/breadboard'
import type { BreadboardHole } from '../types'
export function drawLoupe(c: C, s: Scene, w: number, drawScene: (c: C, s: Scene) => void) {
  const d = s.drag
  if (!d) return
  const R = 54
  let x = d.px,
    y = d.py - 85
  if (y < R + 4) {
    y = Math.max(R + 4, d.py)
    x = d.px + (d.px > w / 2 ? -100 : 100)
  }
  x = Math.max(R + 4, Math.min(w - R - 4, x))
  c.save()
  c.beginPath()
  c.arc(x, y, R, 0, TAU)
  c.fillStyle = '#14211f'
  c.fill()
  c.clip()
  const z = s.view.s * 2.5
  c.translate(x, y)
  c.scale(z, z)
  c.translate(-d.wx, -d.wy)
  drawScene(c, s)
  c.restore()
  c.save()
  c.beginPath()
  c.arc(x, y, R, 0, TAU)
  c.strokeStyle = '#e8b44a'
  c.lineWidth = 3
  c.stroke()
  for (const [dx, dy] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ])
    line(
      c,
      [
        { x: x + dx * 5, y: y + dy * 5 },
        { x: x + dx * 18, y: y + dy * 18 },
      ],
      '#00e5ff',
      1.5,
    )
  c.font = '600 12px system-ui'
  const tw = c.measureText(d.label).width + 16
  const lx = Math.max(tw / 2 + 2, Math.min(w - tw / 2 - 2, x))
  box(c, lx - tw / 2, y + R - 10, tw, 22, 11, '#0f1918')
  text(c, d.label, lx, y + R + 1, '#fff', 12)
  c.restore()
}
export function controls(cv: HTMLCanvasElement, state: Scene, refresh: () => void) {
  let zoom = 1,
    dx = 0,
    dy = 0
  function local(e: PointerEvent) {
    const rect = cv.getBoundingClientRect(),
      v = state.view
    const px = e.clientX - rect.left,
      py = e.clientY - rect.top
    return { px, py, wx: (px - v.x) / v.s, wy: (py - v.y) / v.s }
  }
  type Position = ReturnType<typeof local>
  type Hit = { p: Part; i: number }
  let drag: (Hit & Cursor & { orig: BreadboardHole[]; start: Position }) | null = null
  const fingers = new Map<number, Position>()
  function pair() {
    const [a, b] = fingers.values()
    return {
      distance: Math.max(1, Math.hypot(a.px - b.px, a.py - b.py)),
      x: (a.px + b.px - cv.clientWidth) / 2,
      y: (a.py + b.py - cv.clientHeight) / 2,
    }
  }
  function nearest(x: number, y: number, p: Part) {
    let best = 20,
      found: BreadboardHole | undefined
    for (const h of HOLES) {
      const d = Math.hypot(x - h.x, y - h.y)
      if (d < best) {
        best = d
        found = h
      }
    }
    const h = found
    if (h && h.id !== 'T+1' && h.id !== 'T-1' && !state.parts.some((o) => o !== p && o.ends.includes(h)))
      return h
  }
  cv.onpointerdown = (e) => {
    const q = local(e)
    cv.setPointerCapture(e.pointerId)
    fingers.set(e.pointerId, q)
    if (fingers.size > 1) {
      drag = state.drag = null
      return
    }
    let hit: Hit | undefined,
      best = 28
    for (const p of state.parts) {
      const f = frame(p)
      const list =
        p.type === 'wire'
          ? p.ends.map((h, i) => ({ i, x: h.x, y: h.y }))
          : [{ i: -1, ...lift(f.x, f.y, p.type === 'led' ? 34 : 14, state) }]
      for (const t of list) {
        const d = Math.hypot(t.x - q.wx, t.y - q.wy)
        if (d < best) {
          best = d
          hit = { p, i: t.i }
        }
      }
    }
    if (!hit) return
    const { p, i } = hit
    drag = {
      ...q,
      p,
      i,
      start: q,
      orig: [...p.ends],
      label: i < 0 ? p.ends.map((h) => h.label).join(' → ') : p.ends[i].label,
    }
    state.drag = drag
  }
  cv.onpointermove = (e) => {
    if (!fingers.has(e.pointerId)) return
    const q = local(e)
    if (fingers.size >= 2) {
      const before = pair()
      fingers.set(e.pointerId, q)
      const after = pair(),
        next = Math.min(3, Math.max(1, (zoom * after.distance) / before.distance))
      dx = after.x - ((before.x - dx) * next) / zoom
      dy = after.y - ((before.y - dy) * next) / zoom
      zoom = next
      return
    }
    fingers.set(e.pointerId, q)
    if (!drag) return
    Object.assign(drag, q)
    const { p, i, orig, start } = drag
    if (i < 0) {
      const [a, b] = orig.map((h) => nearest(h.x + q.wx - start.wx, h.y + q.wy - start.wy, p))
      if (!a || !b || a === b || (a === p.ends[0] && b === p.ends[1])) return
      p.ends = [a, b]
      drag.label = a.label + ' → ' + b.label
    } else {
      const h = nearest(q.wx, q.wy, p)
      if (!h || p.ends.includes(h)) return
      p.ends[i] = h
      drag.label = h.label
    }
    refresh()
  }
  cv.onlostpointercapture = (e) => {
    fingers.delete(e.pointerId)
    drag = state.drag = null
  }
  return (w: number, h: number, k: number) => {
    const s = k * zoom
    const bound = (d: number, size: number) => Math.sign(d) * Math.min(Math.abs(d), (size * (zoom - 1)) / 2)
    dx = bound(dx, k * W)
    dy = bound(dy, k * H)
    state.view = { s, x: (w - W * s) / 2 + dx, y: (h - H * s) / 2 + dy }
  }
}
