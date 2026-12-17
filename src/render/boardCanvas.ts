import { C, Scene, Part, W, H, lift, dot, lerp } from './primitives'
import { drawBreadboard, drawCopperStrips, drawTraces } from './surface'
import { frame, drawResistor, drawLED, drawWire, wirePoints } from './components'
import { drawLoupe, controls } from '../input/touchController'
export const pixelSize = (size: number, dpr: number) => Math.round(size * dpr)
function route(s: Scene) {
  // breadth-first search from + rail to − rail; LED conducts anode to cathode only
  const q: { node: string; steps: { p: Part; i: number }[] }[] = [{ node: 'T+', steps: [] }],
    seen = new Set(['T+'])
  while (q.length) {
    const { node, steps } = q.shift()!
    if (node == 'T-')
      return {
        steps,
        led: steps.some((e) => e.p.type == 'led'),
        res: steps.some((e) => e.p.type == 'resistor'),
      }
    for (const p of s.parts)
      for (const i of [0, 1]) {
        if (p.ends[i].node != node || (p.type == 'led' && i)) continue
        const n = p.ends[1 - i].node
        if (!seen.has(n)) {
          seen.add(n)
          q.push({ node: n, steps: [...steps, { p, i }] })
        }
      }
  }
  return null
}
function drawCurrent(c: C, s: Scene) {
  if (!s.flowing) return
  const path = route(s)
  if (!path) return
  let pts = [{ x: 12, y: 26 }]
  for (const { p, i } of path.steps) {
    let seg =
      p.type == 'wire'
        ? wirePoints(p, s)
        : [p.ends[0], lift(frame(p).x, frame(p).y, p.type == 'led' ? 34 : 14, s), p.ends[1]]
    pts = pts.concat(i ? [...seg].reverse() : seg)
  }
  pts.push({ x: 12, y: 48 })
  c.save()
  c.shadowColor = '#ffd34d'
  c.shadowBlur = 6
  let d = (s.time * 40) % 18
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1],
      b = pts[i],
      L = Math.hypot(b.x - a.x, b.y - a.y)
    for (; d < L; d += 18) dot(c, lerp(a.x, b.x, d / L), lerp(a.y, b.y, d / L), 2.3, '#ffe27a')
    d -= L
  }
  c.restore()
}
function drawSmoke(c: C, s: Scene) {
  for (const q of s.smoke) dot(c, q.x, q.y, 4 + q.age * 7, `rgba(190,200,200,${0.3 * (1 - q.age / 2)})`)
}
export function drawScene(c: C, s: Scene) {
  drawBreadboard(c, s)
  drawCopperStrips(c, s)
  drawTraces(c, s)
  for (const type of ['resistor', 'wire', 'led'])
    for (const p of s.parts)
      if (p.type == type) ({ resistor: drawResistor, wire: drawWire, led: drawLED })[type](c, s, p)
  drawCurrent(c, s)
  drawSmoke(c, s)
}

export function start(
  cv: HTMLCanvasElement,
  state: Scene,
  refresh: () => void,
  update: (now: number) => number,
) {
  const ctx = cv.getContext('2d')!
  const fit = controls(cv, state, refresh)
  let last = 0
  function tick(ms: number) {
    const dt = Math.min(0.05, (ms - last) / 1000)
    last = ms
    state.time = ms / 1000
    const dpr = devicePixelRatio || 1,
      w = cv.clientWidth,
      h = cv.clientHeight
    if (cv.width != pixelSize(w, dpr) || cv.height != pixelSize(h, dpr)) {
      cv.width = pixelSize(w, dpr)
      cv.height = pixelSize(h, dpr)
    }
    const k = Math.min((w - 12) / W, (h - 16) / H)
    fit(w, h, k)
    const until = update(state.time)
    const led = state.parts.find((p) => p.type == 'led')!
    if (state.time < until && Math.random() < dt * 18) {
      const f = frame(led),
        o = lift(f.x, f.y, 34, state)
      state.smoke.push({ x: o.x + Math.random() * 10 - 5, y: o.y - 8, age: 0 })
    }
    for (const q of state.smoke) {
      q.age += dt
      q.y -= 26 * dt
      q.x += Math.sin(q.age * 4) * 8 * dt
    }
    state.smoke = state.smoke.filter((q) => q.age < 2)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, w, h)
    ctx.save()
    ctx.translate(state.view.x, state.view.y)
    ctx.scale(state.view.s, state.view.s)
    drawScene(ctx, state)
    ctx.restore()
    drawLoupe(ctx, state, w, drawScene)
    requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
}
