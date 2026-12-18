import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mesh, rod, clearParts } from './models'
import type { Device, Layout, XY } from '../levels/equivalents/layout'

const copper = 0xf8b457,
  silver = 0xc2d7ed
const at = ([x, y]: XY, z = 0) => new T.Vector3(x - 340, 180 - y, z)
const colors = [0x241e23, 0x703c24, 0xe03322, 0xff7614, 0xffff1c, 0x09944f, 0x1e6ab2, 0x952e91, 0x888888, 0xfefefe]

function housing(g: T.Group) {
  const plate = (w: number, h: number, z: number, color: number) =>
    mesh(g, new RoundedBoxGeometry(w, h, 14, 2, 7), color, at([340, 180], z), 0.31)
  plate(668, 346, -26, 0x192437)
  plate(670, 348, -18, 0xe39131)
  plate(666, 344, -10, 0x294158)
  plate(644, 322, -7, 0x13534e)
  for (const x of [26, 654])
    for (const y of [28, 332]) {
      rod(g, at([x, y]), at([x, y], 4), 7, copper)
      mesh(g, new T.BoxGeometry(9, 2, 1), 0x49271b, at([x, y], 4)).rotation.z = x + y
    }
  const pins = new T.InstancedMesh(
    new T.CylinderGeometry(1.45, 1.45, 1, 6).rotateX(Math.PI / 2),
    new T.MeshStandardMaterial({ color: 0x082d30 }),
    31 * 15,
  )
  for (let i = 0; i < pins.count; i++)
    pins.setMatrixAt(i, new T.Matrix4().makeTranslation(((i % 31) - 15) * 20, (Math.floor(i / 31) - 7) * 20, 0))
  g.add(pins)
}
function device(g: T.Group, { from, to, id, kind, value, name, selected }: Device) {
  const a = at(from),
    b = at(to),
    mid = (t: number, z: number) =>
      at(
        [(from[0] + to[0]) / 2 + (from[0] === to[0] ? 0 : t), (from[1] + to[1]) / 2 + (from[0] === to[0] ? t : 0)],
        z,
      )
  const dot = (x: number, y: number, z = 26) => mid(0, z).add(new T.Vector3(x, y, 0))
  if (kind === 'post') {
    rod(g, a, a.clone().setZ(11), 20, 0x111824)
    rod(g, a.clone().setZ(10), a.clone().setZ(24), 17, id === 'A' ? 0xdc3827 : 0x277ae0)
    rod(g, a.clone().setZ(24), a.clone().setZ(26), 10, selected ? 0x69ffb8 : copper)
    rod(g, a.clone().setZ(26), a.clone().setZ(27), 6, 0x1e1822)
    return
  }
  for (const [p, sign] of [
    [a, -1],
    [b, 1],
  ] as const) {
    const start = p.clone().setZ(2),
      end = mid(sign * 40, 2)
    rod(g, start, end, 3.4, copper)
    rod(g, end, end.clone().setZ(6), 9, copper)
    rod(g, end.clone().setZ(6), end.clone().setZ(7), 5, 0x101b28)
    if (kind === 'socket' || kind === 'open') continue
    const pin = end.clone().setZ(15)
    rod(g, end, pin, 2.2, silver)
    rod(g, pin, mid(0, 15), kind === 'link' ? 4 : 2.3, kind === 'link' ? 0xf0612d : silver)
  }
  if (kind === 'resistor') {
    const band = (x: number, width: number, r: number, color: number) =>
      rod(g, mid(x - width / 2, 15), mid(x + width / 2, 15), r, color, 0.1)
    const tint = id === 'RL' ? 0x80d8ea : 0xf1bf7e
    band(0, 51, 10, tint)
    for (const s of [-1, 1]) band(s * 21, 11, 11.5, tint)
    const exponent = Math.floor(Math.log10(value!)) - 1
    const digits = Math.round(value! / 10 ** exponent)
    ;[Math.floor(digits / 10), digits % 10, exponent].forEach((d, i) => band(-14 + 10 * i, 4, 10.5, colors[d]))
    band(20, 4, 12, 0xe9a13c)
  }
  if (kind === 'voltage' || kind === 'current' || kind === 'meter') {
    rod(g, dot(0, 0, 3), dot(0, 0, 20), 34, selected ? 0x77ffc2 : 0x122338)
    rod(g, dot(0, 0, 20), dot(0, 0, 24), 31, copper)
    rod(g, dot(0, 0, 24), dot(0, 0), 28, kind === 'voltage' ? 0xae3023 : 0x134a85)
    const line = (x: number, y: number, u: number, v: number) =>
      rod(g, dot(x, y, 27), dot(u, v, 27), 2.5, 0xffffe1)
    if (kind === 'voltage') {
      line(-8, 11, 8, 11)
      line(0, 3, 0, 19)
      line(-8, -12, 8, -12)
    } else if (kind === 'current') {
      line(0, -17, 0, 16)
      line(0, 16, -10, 5)
      line(0, 16, 10, 5)
    } else {
      line(-17, 0, -10, 12)
      line(-10, 12, 10, 12)
      line(10, 12, 17, 0)
      line(0, -12, name.endsWith('V') ? -8 : 8, 6)
    }
  }
}

// Static orthographic instrument. Only redraw when the model or viewport changes.
export function trainer(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true })
  if (!context) return
  const renderer = new T.WebGLRenderer({ canvas, context, alpha: true, antialias: true })
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-350, 350, 190, -190, 1, 1600)
  const shell = new T.Group(),
    parts = new T.Group()
  housing(shell)
  camera.position.set(0, -340, 830)
  camera.lookAt(0, 0, 0)
  const key = new T.DirectionalLight(0xffecd2, 2.3)
  key.position.set(-290, 335, 470)
  key.castShadow = true
  Object.assign(key.shadow.camera, { left: -430, right: 430, top: 340, bottom: -340, far: 1300 })
  key.shadow.normalBias = 0.5
  key.shadow.mapSize.set(1024, 1024)
  renderer.shadowMap.enabled = true
  scene.add(shell, parts, key, new T.HemisphereLight(0xf8ffff, 0xffb87c, 1.85))
  function draw() {
    if (!canvas.clientWidth) return
    const density = Math.min(devicePixelRatio, 2, 1440 / canvas.clientWidth)
    renderer.setSize(canvas.clientWidth * density, canvas.clientHeight * density, false)
    renderer.render(scene, camera)
  }
  new ResizeObserver(draw).observe(canvas)
  canvas.addEventListener('webglcontextrestored', draw)
  return (layout: Layout) => {
    clearParts(parts)
    for (const [a, b] of layout.wires) rod(parts, at(a, 2), at(b, 2), 3.4, copper)
    for (const part of layout.devices) device(parts, part)
    draw()
  }
}
