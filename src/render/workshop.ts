import * as T from 'three'
import { assemble, clearParts, housing, position, pitch, cable } from './models'
import type { Scene, C } from './primitives'

export function workshop(game: HTMLCanvasElement, s: Scene) {
  const cv = document.createElement('canvas')
  cv.id = 'workshop'
  const gl = cv.getContext('webgl2', { alpha: true, antialias: true, preserveDrawingBuffer: true })
  if (!gl) return
  const renderer = new T.WebGLRenderer({ canvas: cv, context: gl, alpha: true, antialias: true })
  game.before(cv)
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 1, 2000)
  const shell = new T.Group(),
    parts = new T.Group()
  const paint = housing(shell, s)
  const key = new T.DirectionalLight(0xffecd4, 2)
  key.position.set(-250, 180, 440)
  key.castShadow = true
  Object.assign(key.shadow.camera, { left: -310, right: 310, top: 300, bottom: -300, far: 1000 })
  key.shadow.mapSize.set(1024, 1024)
  key.shadow.normalBias = 0.55
  renderer.shadowMap.enabled = true
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.type = T.PCFShadowMap
  const edge = new T.DirectionalLight(0xa3ddff, 1.4)
  edge.position.set(270, -80, 100)
  scene.add(shell, parts, key, edge, new T.HemisphereLight(0xfffaff, 0xffac85, 1.18))
  let yaw = -0.09,
    angle = 0.65,
    old = '',
    geometry = '',
    w = 1,
    h = 1
  let movingUntil = 0,
    previousView = ''
  const ray = new T.Raycaster()
  cv.addEventListener('webglcontextrestored', () => {
    old = geometry = ''
  })
  function project(x: number, y: number, z = 0) {
    const v = position({ x, y }, z).project(camera)
    return { x: ((1 + v.x) * w) / 2, y: ((1 - v.y) * h) / 2 }
  }
  function plane(px: number, py: number, z = 0) {
    ray.setFromCamera(new T.Vector2((px * 2) / w - 1, 1 - (py * 2) / h), camera)
    const v = ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 0, 1), -z), new T.Vector3())!
    return { px, py, wx: v.x + 155, wy: 230 - v.y / pitch }
  }
  function render(width: number, height: number, dpr: number, k: number) {
    const id = [s.revision, s.flash, s.overload].join('/')
    const v = s.view
    const view = [v.s, v.x, v.y, yaw, angle].join()
    if (view !== previousView) movingUntil = s.time + 0.2
    previousView = view
    const moving = s.time < movingUntil
    const next = [moving, id, width, height, dpr, v.s, v.x, v.y, yaw, angle, s.viewMorph >= 0.25].join()
    if (next === old) return
    old = next
    if (id !== geometry) {
      renderer.shadowMap.needsUpdate = true
      geometry = id
      clearParts(parts)
      assemble(parts, s)
    }
    paint()
    w = width
    h = height
    const density = moving
      ? Math.min(dpr, Math.sqrt(105000 / (w * h)))
      : Math.min(dpr, 1.75, Math.sqrt(1450000 / (w * h)))
    if (cv.width !== Math.floor(w * density) || cv.height !== Math.floor(h * density))
      renderer.setSize(w * density, h * density, false)
    const cos = Math.abs(Math.cos(yaw)),
      sin = Math.abs(Math.sin(yaw))
    const scale =
      (Math.min(
        w / (452 * cos + 365 * sin),
        h / ((452 * sin + 365 * cos) * Math.cos(angle) + 75 * Math.sin(angle)),
      ) *
        v.s) /
      k
    const x = -(v.x + 155 * v.s - w / 2) / scale,
      y = (v.y + 237 * v.s * s.compression - h / 2) / scale
    Object.assign(camera, {
      left: x - w / 2 / scale,
      right: x + w / 2 / scale,
      top: y + h / 2 / scale,
      bottom: y - h / 2 / scale,
    })
    camera.position.set(
      700 * Math.sin(yaw) * Math.sin(angle),
      -700 * Math.cos(yaw) * Math.sin(angle),
      700 * Math.cos(angle),
    )
    camera.up.set(0, 0, 1)
    camera.lookAt(0, 0, 0)
    camera.updateProjectionMatrix()
    renderer.render(scene, camera)
  }
  function overlay(c: C, d: number) {
    const o = project(0, 0),
      x = project(1, 0),
      y = project(0, 1)
    c.setTransform((x.x - o.x) * d, (x.y - o.y) * d, (y.x - o.x) * d, (y.y - o.y) * d, o.x * d, o.y * d)
  }
  function elevated(x: number, y: number, z: number) {
    const screen = project(x, y, z),
      v = plane(screen.x, screen.y)
    return { x: v.wx, y: v.wy }
  }
  function track(p: Scene['parts'][number]) {
    if (p.type === 'wire')
      return cable(p)
        .getPoints(24)
        .map((v) => elevated(v.x + 155, 230 - v.y / pitch, v.z))
    const z = p.type === 'led' ? 26 : 13
    return [p.ends[0], ...p.ends.map((q) => elevated(q.x, q.y, z)), p.ends[1]]
  }
  return {
    elevated,
    track,
    cv,
    render,
    overlay,
    project,
    plane,
    rotate(dx: number, dy: number) {
      yaw += dx * 0.007
      angle = T.MathUtils.clamp(angle + dy * 0.006, 0.12, 1.14)
    },
    home() {
      yaw = -0.09
      angle = 0.65
    },
  }
}
export type Orbit = ReturnType<typeof workshop>
