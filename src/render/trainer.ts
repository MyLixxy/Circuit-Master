import * as T from 'three'
import { bench, battery, lead } from './bench'
import { rod, resistor, clearParts } from './models'
import type { Device, Layout, XY } from '../levels/equivalents/layout'
import { gestures } from '../input/trainerGestures'

const vec = (x: number, y: number, z = 0) => new T.Vector3(x, y, z)
const sockets = Array.from({ length: 420 }, (_, i) => {
  const row = i % 14
  const y =
    row < 2
      ? -1.98 + row * 0.22
      : row < 7
        ? -1.34 + (row - 2) * 0.24
        : row < 12
          ? 0.38 + (row - 7) * 0.24
          : 1.76 + (row - 12) * 0.22
  return vec((-3.48 + Math.floor(i / 14) * 0.24) * 44, -y * 44)
})
// The trainer's wired sockets share the schematic's logical junctions.
function point([x, y]: XY) {
  const column = Math.round(((x - 70) * 29) / 534)
  return vec((column - 14.5) * 10.56, ((180 - y) * 58.96) / 110)
}
const red = 0xb6231d,
  black = 0x202224,
  blue = 0x305b9e
function jumper(g: T.Group, a: T.Vector3, b: T.Vector3, color: number, height = 13) {
  const up = vec(0, 0, height)
  lead(
    g,
    [a, a.clone().add(up), a.clone().lerp(b, 0.5).addScaledVector(up, 1.45), b.clone().add(up), b],
    color,
    1.85,
  )
}
function modulePart(g: T.Group, p: Device) {
  const a = point(p.from),
    b = point(p.to),
    center = a.clone().lerp(b, 0.5)
  const offset = (x: number, y: number, z: number) => center.clone().add(vec(x, y, z))
  const at = (z: number) => offset(0, 0, z)
  const pin = (q: T.Vector3) => rod(g, q, q.clone().setZ(4), 3.8, 0xaa8252)
  if (p.kind === 'post') {
    rod(g, a, at(10), 9, black)
    rod(g, at(10), at(20), 8, p.id === 'A' ? red : blue)
    rod(g, at(20), at(21), 5, p.selected ? 0x72edac : 0xd7a75b)
    rod(g, at(21), at(22), 2.7, black)
    return at(20)
  }
  if (p.kind === 'voltage' && p.id !== 'V2') {
    battery(g, p.value + ' V', a, b)
    return vec(-220, 0, 31)
  }
  if (p.kind === 'open' || p.kind === 'socket') {
    for (const q of [a, b]) {
      const plug = q.clone().lerp(center, 0.56)
      rod(g, q, plug, 1.5, 0xaeb4b7, 0.75)
      pin(plug)
      rod(g, plug.clone().setZ(4), plug.clone().setZ(5), 2, black)
    }
    return at(5)
  }
  if (p.kind === 'link') {
    jumper(g, a, b, red, 18)
    return at(22)
  }
  pin(a)
  pin(b)
  if (p.kind === 'resistor') {
    resistor(g, a, b, p.value!)
    return at(19.5)
  }
  for (const q of [a, b]) rod(g, q, at(6), 2, black)
  rod(g, at(3), at(15), 17, black)
  rod(g, at(15), at(17), 16, 0xb87842, 0.65)
  rod(g, at(17), at(18), 14, p.kind === 'voltage' ? red : blue)
  const line = (x: number, y: number, u: number, v: number) =>
    rod(g, offset(x, y, 19), offset(u, v, 19), 1.25, 0xfff3df)
  if (p.kind === 'current') {
    line(0, -9, 0, 9)
    line(0, 9, -6, 3)
    line(0, 9, 6, 3)
  } else if (p.kind === 'voltage') {
    line(-4, 5, 4, 5)
    line(0, 1, 0, 9)
    line(-4, -6, 4, -6)
  } else {
    line(-8, 2, -5, 7)
    line(-5, 7, 5, 7)
    line(5, 7, 8, 2)
    line(0, -6, 3, 3)
  }
  return at(18)
}

export function trainer(canvas: HTMLCanvasElement) {
  const lab = bench(canvas, sockets)
  if (!lab) return
  const root = canvas.parentElement!
  let pins: T.Vector3[] = []
  const draw = gestures(root, lab, (zoom, dx, dy, moving) => {
    if (canvas.hidden) return
    lab.draw(zoom, dx, dy, moving, true)
    root.querySelectorAll<HTMLElement>('[data-part]').forEach((button, i) => {
      const { x, y } = lab.project(pins[i])
      button.style.left = x + 'px'
      button.style.top = y + 'px'
    })
  })
  new ResizeObserver(draw).observe(canvas)
  canvas.addEventListener('webglcontextrestored', () => {
    lab.relight()
    draw()
  })
  return (layout: Layout) => {
    clearParts(lab.parts)
    const junctions = layout.devices.flatMap((d) => [d.from, d.to])
    for (const [a, b] of layout.wires) {
      const xs = [
        ...new Set([
          a[0],
          b[0],
          ...junctions.filter((q) => q[1] === a[1] && q[0] > a[0] && q[0] < b[0]).map((q) => q[0]),
        ]),
      ].sort((m, n) => m - n)
      xs.slice(1).forEach((x, i) =>
        jumper(lab.parts, point([xs[i], a[1]]), point([x, a[1]]), a[1] < 180 ? blue : black),
      )
    }
    pins = layout.devices.map((p) => modulePart(lab.parts, p))
    lab.relight()
    draw()
  }
}
