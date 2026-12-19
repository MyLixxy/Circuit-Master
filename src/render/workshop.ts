import * as T from 'three'
import { targetDistance } from '../input/projection'
import { HOLES, hole } from '../sim/breadboard'
import { bench, battery, box } from './bench'
import { assemble, clearParts, position, pitch, cable } from './models'
import type { Scene, C } from './primitives'

export function workshop(game: HTMLCanvasElement, s: Scene) {
  const cv = document.createElement('canvas')
  cv.id = 'workshop'
  const lab = bench(
    cv,
    HOLES.map((h) => position(h)),
  )
  if (!lab) return
  game.before(cv)
  battery(lab.table, '9 V', position(hole('T+1')), position(hole('T-1')))
  const strips = new T.Group()
  lab.table.add(strips)
  for (const node of new Set(HOLES.map((h) => h.node))) {
    const group = HOLES.filter((h) => h.node === node)
    const a = position(group[0]),
      b = position(group.at(-1)!)
    const mid = a.clone().lerp(b, 0.5).setZ(-0.18)
    box(strips, mid, Math.abs(a.x - b.x) + 10, Math.abs(a.y - b.y) + 7, 0.43, 0x1d9a88)
  }
  const ray = new T.Raycaster()
  let old = '',
    geometry = '',
    movingUntil = 0,
    scale = 1,
    previous = '',
    angle = 0
  cv.addEventListener('webglcontextrestored', () => {
    old = geometry = ''
  })
  function distance(p: Scene['parts'][number], i: number, x: number, y: number) {
    const project = lab!.project
    if (i >= 0) return targetDistance(x, y, project(position(p.ends[i])), project(position(p.ends[i], 9)))
    const [a, b] = p.ends.map((h) => position(h, 13))
    const mid = a.clone().lerp(b, 0.5)
    if (p.type === 'led') return targetDistance(x, y, project(mid), project(mid.setZ(42)))
    const half = b.sub(a).multiplyScalar(0.3)
    return targetDistance(x, y, project(mid.clone().sub(half)), project(mid.add(half)))
  }
  function plane(px: number, py: number, z = 0) {
    ray.setFromCamera(new T.Vector2((px * 2) / cv.clientWidth - 1, 1 - (py * 2) / cv.clientHeight), lab!.camera)
    const v = ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 0, 1), -z * 1.5), new T.Vector3())
    return { px, py, wx: v ? v.x + 180 : Infinity, wy: v ? 223 - v.y / pitch : Infinity }
  }
  function render(w: number, h: number, dpr: number, k: number) {
    const view = s.view,
      zoom = view.s / k
    const dx = view.x + 155 * view.s - w / 2,
      dy = view.y + 237 * view.s * s.compression - h / 2
    const next = [angle, zoom, dx, dy].join()
    if (previous && previous !== next) movingUntil = s.time + 0.16
    previous = next
    const moving = s.time < movingUntil
    const id = [s.revision, s.flash, s.overload].join()
    const key = [w, h, dpr, next, id, moving, s.viewMorph >= 0.25].join()
    if (key === old) return false
    old = key
    if (geometry !== id) {
      geometry = id
      clearParts(lab!.parts)
      assemble(lab!.parts, s)
      lab!.relight()
    }
    strips.visible = s.viewMorph >= 0.25
    lab!.draw(zoom, dx, dy, moving)
    scale = Math.max(0.3, Math.min(w / 650, h / 440) * zoom)
    return true
  }
  // Effects run in screen space. Project every elevated point individually under perspective.
  function screen(v: T.Vector3) {
    const q = lab!.project(v)
    return { x: q.x / scale, y: q.y / scale }
  }
  function elevated(x: number, y: number, z = 0) {
    return screen(position({ x, y }, z))
  }
  function track(p: Scene['parts'][number]) {
    if (p.type === 'wire') return cable(p).getPoints(24).map(screen)
    const z = p.type === 'led' ? 15 : 13
    return [screen(position(p.ends[0])), ...p.ends.map((h) => screen(position(h, z))), screen(position(p.ends[1]))]
  }
  return {
    cv,
    distance,
    plane,
    render,
    track,
    elevated,
    overlay(c: C, d: number) {
      c.setTransform(scale * d, 0, 0, scale * d, 0, 0)
    },
    rotate(dx: number, dy: number) {
      angle++
      lab!.orbit(dx, dy)
    },
    home() {
      angle++
      lab!.home()
    },
    battery() {
      return lab!.project(new T.Vector3(-220, 0, 31))
    },
  }
}
export type Orbit = ReturnType<typeof workshop>
