import type { Orbit } from '../render/workshop'
import { unproject, targetDistance } from './projection'
import { C, Scene, Part, Cursor, TAU, line, box, text, lift } from '../render/primitives'
import { frame } from '../render/components'
import { HOLES } from '../sim/breadboard'
import type { BreadboardHole } from '../types'
export function drawLoupe(c: C, s: Scene, w: number, base: HTMLCanvasElement) {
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
  const z = 2.25
  c.translate(x, y)
  c.scale(z, z)
  c.drawImage(base, -d.px, -d.py, base.clientWidth, base.clientHeight)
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
export function controls(cv: HTMLCanvasElement, state: Scene, refresh: () => void, lab: Orbit) {
  const live = () => (state.target < 0.75 ? lab : undefined)
  let zoom = 1,
    dx = 0,
    dy = 0
  function local(e: PointerEvent) {
    const rect = cv.parentElement!.getBoundingClientRect(),
      v = state.view
    const px = e.clientX - rect.left,
      py = e.clientY - rect.top
    return live()?.plane(px, py) ?? unproject(px, py, rect.width, rect.height, v, state.compression)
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
    if (h && h.id !== 'T+1' && h.id !== 'T-1' && !state.parts.some((o) => o !== p && o.ends.includes(h))) return h
  }
  let powerTap: Position | undefined
  cv.onpointerdown = (e) => {
    const q = local(e)
    cv.setPointerCapture(e.pointerId)
    fingers.set(e.pointerId, q)
    if (fingers.size > 1) {
      powerTap = undefined
      drag = state.drag = null
      return
    }
    const button = live()?.battery()
    if (button && Math.hypot(button.x - q.px, button.y - q.py) < Math.max(18, state.view.s * 15)) {
      powerTap = q
      return
    }
    let hit: Hit | undefined,
      best = Math.min(32, Math.max(17, 25 / state.view.s))
    for (const p of state.parts) {
      const f = frame(p)
      const list =
        p.type === 'wire'
          ? p.ends.map((h, i) => ({ i, x: h.x, y: h.y }))
          : [{ i: -1, ...lift(f.x, f.y, p.type === 'led' ? 34 : 14, state) }]
      for (const t of list) {
        const orbit = live()
        const d = orbit
          ? orbit.distance(p, t.i, q.px, q.py) / Math.max(0.75, state.view.s * 0.72)
          : Math.hypot(
              Math.max(0, Math.abs(t.x - q.wx) - (p.type === 'resistor' ? 16 : 0)),
              (t.y - q.wy) * state.compression,
            )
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
    state.selected = p
    state.pulse = state.time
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
    const previous = fingers.get(e.pointerId)!
    fingers.set(e.pointerId, q)
    if (powerTap && Math.hypot(powerTap.px - q.px, powerTap.py - q.py) > 5) powerTap = undefined
    if (!drag) {
      if (live()) {
        lab!.rotate(q.px - previous.px, q.py - previous.py)
        return
      }
      dx += q.px - previous.px
      dy += q.py - previous.py
      return
    }
    Object.assign(drag, q)
    const { p, i, orig, start } = drag
    const last = [...p.ends]
    if (i < 0) {
      const [a, b] = orig.map((h) => nearest(h.x + q.wx - start.wx, h.y + q.wy - start.wy, p))
      if (!a || !b || a === b || (a === p.ends[0] && b === p.ends[1])) return
      p.ends = [a, b]
      drag.label = a.label + ' → ' + b.label
    } else {
      const h = nearest(q.wx + orig[i].x - start.wx, q.wy + orig[i].y - start.wy, p)
      if (!h || p.ends.includes(h)) return
      p.ends[i] = h
      drag.label = h.label
    }
    state.snap = { part: p, from: last, at: performance.now() / 1000 }
    state.pulse = state.time
    refresh()
  }
  cv.onpointerup = () => {
    if (powerTap) document.getElementById('power')!.click()
  }
  cv.onlostpointercapture = (e) => {
    powerTap = undefined
    fingers.delete(e.pointerId)
    drag = state.drag = null
  }
  document.getElementById('home')!.onclick = () => {
    lab?.home()
    zoom = 1
    dx = dy = 0
  }
  document.getElementById('home')!.hidden = !lab
  function change(factor: number) {
    zoom = Math.min(3, Math.max(1, zoom * factor))
  }
  document.getElementById('plus')!.onclick = () => change(1.32)
  document.getElementById('minus')!.onclick = () => change(1 / 1.32)
  cv.onwheel = (e) => {
    e.preventDefault()
    change(Math.exp(-e.deltaY * 0.001))
  }
  return (w: number, h: number, k: number) => {
    const s = k * zoom
    const bound = (d: number, size: number) => Math.sign(d) * Math.min(Math.abs(d), (size * (zoom - 1)) / 2)
    dx = bound(dx, k * 440)
    dy = bound(dy, k * 500 * state.compression)
    state.view = { s, x: w / 2 - 155 * s + dx, y: h / 2 - 237 * s * state.compression + dy }
  }
}
