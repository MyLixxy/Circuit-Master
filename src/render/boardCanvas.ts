import { performancePanel } from './performance'
import { Orbit, workshop } from './workshop'
import { effects } from './effects'
import { indicator } from './chassis'
import { distance } from '../input/projection'
import { C, Scene, Part, lift, dot, lerp } from './primitives'
import { surface, measurements, drawTraces } from './surface'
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
        if (p.ends[i].node != node || (p.type == 'led' && (i || !s.brightness))) continue
        const n = p.ends[1 - i].node
        if (!seen.has(n)) {
          seen.add(n)
          q.push({ node: n, steps: [...steps, { p, i }] })
        }
      }
  }
  return null
}
function drawCurrent(c: C, s: Scene, lab: Orbit) {
  if (!s.flowing || s.snap) return
  const path = route(s)
  if (!path) return
  let pts = [lab?.elevated(37, 26) ?? { x: 12, y: 26 }]
  for (const { p, i } of path.steps) {
    let seg = lab
      ? lab.track(p)
      : p.type == 'wire'
        ? wirePoints(p, s)
        : [p.ends[0], lift(frame(p).x, frame(p).y, p.type == 'led' ? 34 : 14, s), p.ends[1]]
    pts = pts.concat(i ? [...seg].reverse() : seg)
  }
  pts.push(lab?.elevated(37, 48) ?? { x: 12, y: 48 })
  c.save()
  c.shadowColor = '#ffd34d'
  c.shadowBlur = 3
  let d = (s.time * (32 + s.brightness * 35)) % 35
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1],
      b = pts[i],
      L = Math.hypot(b.x - a.x, b.y - a.y)
    for (; d < L; d += 35) dot(c, lerp(a.x, b.x, d / L), lerp(a.y, b.y, d / L), 1.7, '#ffe27a')
    d -= L
  }
  c.restore()
}
// Only the drawing eases between holes. The circuit always uses snapped terminals.
function animated(s: Scene, p: Part): Part {
  const a = s.snap
  if (!a || p !== a.part) return p
  const t = 1 - Math.pow(Math.min(1, Math.max(0, (s.time - a.at) / 0.09)), 3)
  const move = (i: number) => {
    const h = p.ends[i],
      old = a.from[i]
    return { ...h, x: lerp(h.x, old.x, t), y: lerp(h.y, old.y, t) }
  }
  return { ...p, ends: [move(0), move(1)] }
}
export function drawScene(c: C, s: Scene) {
  surface(c, s)
  indicator(c, s.powered)
  drawTraces(c, s)
  measurements(c, s)
  for (const type of ['resistor', 'wire', 'led'])
    for (const p of s.parts)
      if (p.type == type) ({ resistor: drawResistor, wire: drawWire, led: drawLED })[type](c, s, animated(s, p))
}

export function start(cv: HTMLCanvasElement, state: Scene, refresh: () => void, update: (now: number) => number) {
  const ctx = cv.getContext('2d')!
  const panel = performancePanel()
  const lab = workshop(cv, state)
  const fit = controls(cv, state, refresh, lab)
  const base = document.querySelector<HTMLCanvasElement>('#base')!
  const bg = base.getContext('2d')!
  let last = 0,
    old = '',
    active = false
  function transform(c: C, d: number) {
    const { s, x, y } = state.view
    c.setTransform(d * s, 0, 0, d * s * state.compression, x * d, y * d)
  }
  function tick(ms: number) {
    requestAnimationFrame(tick)
    if (!panel.due(ms)) return
    const dt = Math.min(0.05, (ms - last) / 1000)
    last = ms
    state.time = ms / 1000
    const live = lab && state.target < 0.75 ? lab : undefined
    document.body.classList.toggle('diagram', !live)
    const dpr = Math.min(devicePixelRatio || 1, 2),
      w = cv.clientWidth,
      h = cv.clientHeight
    if (cv.width != pixelSize(w, dpr) || cv.height != pixelSize(h, dpr)) {
      base.width = cv.width = pixelSize(w, dpr)
      cv.parentElement!.style.setProperty('--distance', h * distance + 'px')
      base.height = cv.height = pixelSize(h, dpr)
    }
    const k = Math.min(w / 466, h / (live ? 244 : 290))
    if (k <= 0) return
    state.compression = Math.min(0.94, h / (536 * k))
    const diff = state.target - state.viewMorph
    state.viewMorph += Math.abs(diff) < 0.003 ? diff : diff * (1 - Math.exp(-dt * 14))
    fit(w, h, k)
    const until = update(state.time)
    let sceneDrawn = false
    if (lab) {
      lab.cv.hidden = !live
      base.hidden = !!live
      cv.classList.toggle('flat', !!live)
      if (live) sceneDrawn = lab.render(w, h, dpr, k)
    }
    const led = state.parts.find((p) => p.type == 'led')!
    if (state.time < until && Math.random() < dt * 18) {
      const f = frame(led),
        o = live?.elevated(f.x, f.y, 32) ?? lift(f.x, f.y, 34, state)
      state.smoke.push({ x: o.x + Math.random() * 10 - 5, y: o.y - 8, age: 0 })
    }
    for (const q of state.smoke) {
      q.age += dt
      q.y -= (30 * dt) / (live ? 1 : state.compression)
      q.x += Math.sin(q.age * 4) * 8 * dt
    }
    state.smoke = state.smoke.filter((q) => q.age < 2)

    const key = [
      cv.width,
      cv.height,
      dpr,
      state.revision,
      state.viewMorph,
      state.flash,
      state.overload,
      state.view.x,
      state.view.y,
      state.view.s,
    ].join(',')
    if (!live && (old !== key || state.snap)) {
      if (state.snap && state.time - state.snap.at >= 0.09) state.snap = undefined
      old = key
      bg.resetTransform()
      bg.clearRect(0, 0, base.width, base.height)
      transform(bg, dpr)
      drawScene(bg, state)
      sceneDrawn = true
    }
    if (live) {
      old = ''
      state.snap = undefined
    }
    const animate = !!(
      state.flowing ||
      state.smoke.length ||
      state.drag ||
      state.overload ||
      state.flash ||
      state.time - state.victory < 1.8 ||
      state.time - state.pulse < 0.5
    )
    if (active || animate) {
      ctx.resetTransform()
      ctx.clearRect(0, 0, cv.width, cv.height)
      if (animate) {
        if (live) live.overlay(ctx, dpr)
        else transform(ctx, dpr)
        drawCurrent(ctx, state, live)
        effects(ctx, state, live)
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
        drawLoupe(ctx, state, w, live?.cv ?? base)
      }
    }
    panel.frame(live?.cv, cv, sceneDrawn, sceneDrawn || active || animate)
    active = animate
  }
  requestAnimationFrame(tick)
}
