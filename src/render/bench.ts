import * as T from 'three'
import { mesh, rod } from './models'

// Prototype dimensions expressed in board units. Local Z points up, the socket plane is Z = 0.
const unit = 44
const world = (x: number, y: number, z: number) => new T.Vector3(x, -z, y - 0.48).multiplyScalar(unit)
export function box(g: T.Group, center: T.Vector3, w: number, d: number, h: number, color: number, metal = 0.0) {
  return mesh(g, new T.BoxGeometry(w, d, h), color, center, metal)
}
export function lead(g: T.Group, points: T.Vector3[], color: number, r = 2) {
  return mesh(g, new T.TubeGeometry(new T.CatmullRomCurve3(points), 32, r, 10), color, new T.Vector3(), 0.02)
}

export function battery(g: T.Group, label: string, plus: T.Vector3, minus: T.Vector3) {
  box(g, world(-5, 0.55, 0), 66, 116.6, 55, 0x202224)
  box(g, world(-5, 0.57, -0.92), 66.9, 35.2, 55.9, 0xb87842, 0.65).material.roughness = 0.35
  for (const x of [-5.35, -4.65]) rod(g, world(x, 0.75, -1.4), world(x, 0.75, -1.56), 7.48, 0xb5b9b8, 0.8)
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 160
  const ctx = c.getContext('2d')!
  ctx.font = 'bold 86px sans-serif'
  ctx.fillStyle = '#e9e4da'
  ctx.textAlign = 'center'
  ctx.fillText(label, 256, 110)
  const texture = new T.CanvasTexture(c)
  texture.colorSpace = T.SRGBColorSpace
  const mark = new T.Mesh(
    new T.PlaneGeometry(56, 20),
    new T.MeshBasicMaterial({ map: texture, transparent: true }),
  )
  mark.position.copy(world(-5, 1.187, 0.35))
  g.add(mark)
  lead(g, [world(-5.35, 0.75, -1.51), world(-5.3, 1.7, -2.2), world(-3.74, 1.5, -2.5), plus], 0xb6231d, 2.85)
  lead(
    g,
    [world(-4.65, 0.75, -1.51), world(-4.3, 1.42, -0.8), world(-4.02, 1.26, minus.y < 0 ? 1.8 : -1), minus],
    0x202224,
    2.85,
  )
}

function deck(g: T.Group, sockets: T.Vector3[]) {
  const slab = (y: number, w: number, h: number, d: number, color: number) =>
    box(g, world(0, y, 0), w * unit, d * unit, h * unit, color)
  slab(-0.45, 24, 0.6, 20, 0x554235)
  slab(-0.11, 12, 0.08, 8, 0x263c39)
  const grid = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshStandardMaterial({ color: 0x50615a }), 42)
  let n = 0
  for (let i = -12; i <= 12; i++)
    grid.setMatrixAt(n++, new T.Matrix4().makeScale(0.53, 352, 0.14).setPosition(world(i * 0.5, -0.064, 0)))
  for (let i = -8; i <= 8; i++)
    grid.setMatrixAt(n++, new T.Matrix4().makeScale(528, 0.53, 0.14).setPosition(world(0, -0.064, i * 0.5)))
  grid.receiveShadow = true
  g.add(grid)
  slab(0.17, 7.8, 0.46, 4.6, 0xe4dfd0)
  slab(0.43, 7.6, 0.08, 4.42, 0xe4dfd0)
  slab(0.477, 7.3, 0.014, 0.25, 0x817e74)
  // On the playable board the bottom positive rail is the inner row.
  const starter = sockets.length === 168
  for (const s of [-1, 1]) {
    const reverse = starter && s === 1
    box(g, world(0, 0.482, s * 2.13), 317, 1.54, 0.4, reverse ? 0x305b9e : 0xb6231d)
    box(g, world(0, 0.482, s * 1.63), 317, 1.54, 0.4, reverse ? 0xb6231d : 0x305b9e)
  }
  const holes = new T.InstancedMesh(
    new T.BoxGeometry(starter ? 7 : 4.62, 4.62, 0.65),
    new T.MeshStandardMaterial({ color: 0x22272a }),
    sockets.length,
  )
  sockets.forEach((p, i) => holes.setMatrixAt(i, new T.Matrix4().makeTranslation(...p.toArray())))
  g.add(holes)
}

export function bench(canvas: HTMLCanvasElement, sockets: T.Vector3[]) {
  const context = canvas.getContext('webgl2', {
    alpha: false,
    antialias: true,
    preserveDrawingBuffer: canvas.id === 'workshop',
  })
  if (!context) return
  const renderer = new T.WebGLRenderer({ canvas, context, antialias: true })
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(42, 1, 4.4, 4400)
  scene.background = new T.Color(0x242a2c)
  scene.fog = new T.Fog(0x242a2c, 18 * unit, 38 * unit)
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  const key = new T.DirectionalLight(0xffdfad, 3),
    fill = new T.DirectionalLight(0xb9d9ff, 1.1)
  key.position.set(-4, -5, 9).multiplyScalar(unit)
  fill.position.set(5, 5, 4)
  key.castShadow = true
  Object.assign(key.shadow.camera, { left: -352, right: 352, top: 352, bottom: -352, far: 1100 })
  key.shadow.normalBias = 0.32
  key.shadow.mapSize.set(1024, 1024)
  const table = new T.Group(),
    parts = new T.Group()
  const sky = new T.HemisphereLight(0xe3edff, 0x59412c, 2)
  sky.position.set(0, 0, 1)
  scene.add(table, parts, key, fill, sky)
  deck(table, sockets)
  let yaw = 0.15,
    elevation = 0.68,
    w = 0,
    h = 0
  function home() {
    yaw = 0.15
    elevation = 0.68
  }
  function orbit(dx: number, dy: number) {
    yaw -= dx * 0.008
    elevation = T.MathUtils.clamp(elevation + dy * 0.008, 0.32, 1.48)
  }
  function project(point: T.Vector3) {
    const v = point.clone().project(camera)
    return { x: ((v.x + 1) * w) / 2, y: ((1 - v.y) * h) / 2 }
  }
  function draw(zoom: number, dx: number, dy: number, moving: boolean, chapter = false) {
    w = canvas.clientWidth
    h = canvas.clientHeight
    if (!w || !h) return
    const density = Math.min(devicePixelRatio, 1.65, Math.sqrt((moving ? 275000 : 1750000) / (w * h)))
    if (canvas.width !== Math.floor(w * density) || canvas.height !== Math.floor(h * density))
      renderer.setSize(w * density, h * density, false)
    const ratio = w / h
    const dist = Math.max(chapter ? 10.9 : 13, (chapter ? 13.9 : 14.6) / ratio) / zoom
    const tilt = Math.min(1.5, elevation + (ratio < 0.8 ? 0.24 : 0))
    const fog = scene.fog as T.Fog
    fog.near = Math.max(18, dist + 4) * unit
    fog.far = fog.near + 20 * unit
    const span = dist * Math.cos(tilt)
    camera.position.copy(world(Math.sin(yaw) * span, Math.sin(tilt) * dist, Math.cos(yaw) * span))
    camera.up.set(0, 0, 1)
    camera.lookAt(world(-0.7, 0.3, 0))
    camera.setViewOffset(w, h, -dx, -dy + (!chapter && h < 520 ? 14 : 0), w, h)
    camera.updateProjectionMatrix()
    renderer.render(scene, camera)
  }
  return {
    draw,
    project,
    orbit,
    home,
    parts,
    table,
    camera,
    relight() {
      renderer.shadowMap.needsUpdate = true
    },
  }
}
