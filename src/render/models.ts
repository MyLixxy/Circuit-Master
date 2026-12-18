import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { HOLES } from '../sim/breadboard'
import { surface } from './surface'
import type { Scene } from './primitives'
import type { Point } from '../types'

export const pitch = 0.69
export const position = (p: Point, z = 0) => new T.Vector3(p.x - 155, (230 - p.y) * pitch, z)
const up = new T.Vector3(0, 1, 0)
export function mesh(group: T.Group, geo: T.BufferGeometry, color: number | string, pos: T.Vector3, metal = 0.13) {
  const obj = new T.Mesh(geo, new T.MeshStandardMaterial({ color, metalness: metal, roughness: 0.34 }))
  obj.position.copy(pos)
  obj.castShadow = obj.receiveShadow = true
  group.add(obj)
  return obj
}
export function rod(group: T.Group, a: T.Vector3, b: T.Vector3, r: number, color: number | string, metal = 0.35) {
  const delta = b.clone().sub(a)
  const m = mesh(group, new T.CylinderGeometry(r, r, delta.length(), 24), color, a.clone().lerp(b, 0.5), metal)
  m.quaternion.setFromUnitVectors(up, delta.normalize())
  return m
}
export function housing(group: T.Group, s: Scene) {
  function slab(w: number, h: number, z: number, d: number, col: number) {
    return mesh(group, new RoundedBoxGeometry(w, h, d, 3, 6), col, new T.Vector3(0, 0, z))
  }
  slab(442, 348, -23, 20, 0x182432)
  slab(444, 350, -17, 6, 0xd38b3e)
  slab(441, 347, -11, 13, 0x35495b)
  slab(438, 342, -5, 9, 0x6e493a)
  // Flight-case hardware and recessed front ventilation.
  for (const sign of [-1, 1]) {
    for (const x of [-202, 202]) {
      const at = (z: number) => new T.Vector3(x, sign * 162, z)
      mesh(group, new RoundedBoxGeometry(44, 30, 36, 2, 4), 0x242e38, at(-17), 0.53)
      for (const off of [-12, 12]) {
        const pin = at(2)
        pin.x += off
        rod(group, pin, pin.clone().setZ(4), 3.8, 0xe6ae58)
        mesh(group, new T.BoxGeometry(5, 0.9, 0.6), 0x362d25, pin.clone().setZ(4)).rotation.z = 0.7
      }
    }
    for (let i = 0; i < 9; i++) {
      const slot = new T.Vector3(sign * (40 + i * 8), -175, -21)
      mesh(group, new T.BoxGeometry(4, 2, 12), 0x090d16, slot)
    }
  }
  for (const x of [-150, 150]) {
    const handle = [
      new T.Vector3(x - 20, -175, -15),
      new T.Vector3(x - 20, -185, -15),
      new T.Vector3(x + 20, -185, -15),
      new T.Vector3(x + 20, -175, -15),
    ]
    mesh(
      group,
      new T.TubeGeometry(new T.CatmullRomCurve3(handle), 18, 3, 10, false),
      0xb5c6c9,
      new T.Vector3(),
      0.55,
    )
  }
  const plates = [0, 0.5].map((viewMorph) => {
    const cv = document.createElement('canvas')
    cv.width = 1320
    cv.height = 1035
    const c = cv.getContext('2d')!
    c.scale(3, 3 * pitch)
    c.translate(65, 20)
    surface(c, { ...s, viewMorph })
    const map = new T.CanvasTexture(cv)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 4
    return map
  })
  const face = mesh(group, new T.PlaneGeometry(440, 345), 0xffffff, new T.Vector3())
  face.material.metalness = 0
  face.material.roughness = 0.85
  face.castShadow = false
  const rims = new T.InstancedMesh(
    new T.CylinderGeometry(6, 4, 1.7, 4, 1, true, Math.PI / 4).rotateX(Math.PI / 2),
    new T.MeshStandardMaterial({ color: 0x996747, side: T.DoubleSide }),
    HOLES.length,
  )
  HOLES.forEach((h, i) => rims.setMatrixAt(i, new T.Matrix4().makeTranslation(...position(h, 1).toArray())))
  group.add(rims)
  const sockets = new T.InstancedMesh(
    new T.BoxGeometry(7, 5, 0.6),
    new T.MeshStandardMaterial({ color: 0x201820 }),
    HOLES.length,
  )
  HOLES.forEach((h, i) => sockets.setMatrixAt(i, new T.Matrix4().makeTranslation(...position(h, 0.2).toArray())))
  group.add(sockets)
  for (const x of [-210, 210])
    for (const y of [-156, 156]) {
      rod(group, new T.Vector3(x, y, 0), new T.Vector3(x, y, 3), 4, 0xd89645)
      mesh(group, new T.BoxGeometry(6, 1, 0.4), 0x37231e, new T.Vector3(x, y, 3)).rotation.z = 0.6
    }
  for (const x of [-126, 126])
    mesh(group, new RoundedBoxGeometry(32, 10, 27, 2, 3), 0xc58b49, new T.Vector3(x, -173, -17), 0.48)
  const cell = (y: number) => position({ x: -33, y }, 4)
  rod(group, cell(111), cell(271), 15, 0x116094)
  for (const y of [110, 248]) rod(group, cell(y), cell(y + 22), 15.6, 0xf8ae45)
  for (const y of [140, 145, 234, 239]) rod(group, cell(y), cell(y + 2), 15.3, 0x8bd4ef)
  const knob = position({ x: -33, y: 383 })
  rod(group, knob, knob.clone().setZ(7), 21, 0x111820)
  rod(group, knob.clone().setZ(7), knob.clone().setZ(10), 18, 0xdb9e51)
  const switchTop = rod(group, knob.clone().setZ(10), knob.clone().setZ(17), 14, 0xae2710)
  const stripe = mesh(group, new T.BoxGeometry(3, 11, 1), 0xffffff, knob.clone().setZ(17))
  const pilot = mesh(group, new T.SphereGeometry(5), 0x174d42, position({ x: -33, y: 321 }))
  return () => {
    face.material.map = plates[Number(s.viewMorph >= 0.25)]
    switchTop.material.color.setHex(s.powered ? 0x159034 : 0xad2712)
    stripe.rotation.z = s.powered ? 0 : Math.PI / 2
    pilot.material.emissive.setHex(s.powered ? 0x41ff90 : 0)
  }
}

export function cable(p: Scene['parts'][number]) {
  const [a, b] = p.ends.map((h) => position(h))
  const top = a.clone().lerp(b, 0.5).setZ(40)
  top.x += p.id === 'W1' ? 13 : -13
  return new T.CatmullRomCurve3([
    a.clone().setZ(9),
    a.clone().setZ(26),
    top,
    b.clone().setZ(26),
    b.clone().setZ(9),
  ])
}
export function assemble(group: T.Group, s: Scene) {
  for (const p of s.parts) {
    const [a, b] = p.ends.map((h) => position(h))
    const center = a.clone().lerp(b, 0.5)
    const dir = b.clone().sub(a).normalize()
    const at = (x: number, z: number) => center.clone().addScaledVector(dir, x).setZ(z)
    const pins = [a, b]
    for (const q of pins) rod(group, q, q.clone().setZ(4), 4, 0xb07839)
    if (p.type === 'wire') {
      const curve = cable(p)
      mesh(group, new T.TubeGeometry(curve, 32, 3.5, 12, false), p.color, new T.Vector3(), 0.06)
      for (const q of pins) {
        rod(group, q.clone().setZ(3), q.clone().setZ(14), 5.4, 0x1d2635)
        rod(group, q.clone().setZ(10), q.clone().setZ(12), 5.6, 0xd79f56)
      }
      continue
    }
    const led = p.type === 'led',
      z = led ? 15 : 13
    for (const q of pins) {
      const top = q.clone().setZ(z)
      rod(group, q, top, 1.55, 0xbcced9)
      rod(group, top, at(0, z), 1.55, 0xc9d7de)
    }
    if (!led) {
      const scale = Math.min(1, a.distanceTo(b) / 80)
      const body = (x: number, w: number, r: number, col: number) =>
        rod(group, at((x - w / 2) * scale, z), at((x + w / 2) * scale, z), r, col, 0.04)
      const tint = s.scorched ? 0x492b24 : 0xf7bd74
      const base = body(0, 49, 9, tint)
      if (s.overload) base.material.emissive.setHex(0xff4600)
      const bands =
        s.ohms === 390
          ? [0xff5500, 0xffffff, 0x732709]
          : s.ohms === 100
            ? [0x732709, 0x100e12, 0x732709]
            : [0xbf1307, 0xbf1307, 0xbf1307]
      for (const sign of [-1, 1]) {
        const cap = mesh(group, new T.SphereGeometry(10.6, 24, 16), tint, at(sign * 22 * scale, z))
        cap.scale.x = scale
      }
      bands.forEach((col, i) => body(-14 + i * 10, 4, 9.35, col))
      body(17, 4, 10.65, 0xe59b23)
      continue
    }
    const red = s.burnt ? 0x302732 : 0xd10b0c
    rod(group, at(0, 14), at(0, 18), 16, red, 0.02)
    for (const i of [-1, 1]) {
      rod(group, at(i * 5, 16), at(i * 5, 28), 1.6, 0xc49a67)
      rod(group, at(i * 5, 26), at(i * 5, 29), i > 0 ? 5 : 2, 0xff914c)
    }
    const mark = at(-24, 4)
    mesh(group, new T.BoxGeometry(9, 2, 1), 0xa11808, mark)
    mesh(group, new T.BoxGeometry(2, 9, 1), 0xa11808, mark)
    const dome = mesh(group, new T.CapsuleGeometry(14, 12, 10, 32), red, at(0, 24))
    dome.rotation.x = Math.PI / 2
    dome.material.transparent = true
    dome.material.opacity = s.burnt ? 1 : 0.72
    dome.material.roughness = 0.14
    dome.material.emissive.setRGB(s.brightness, 0, 0)
    const lit = s.flash ? 2 : s.brightness
    const lamp = new T.PointLight(0xff2508, lit * 4800, 107)
    lamp.position.copy(at(0, 29))
    group.add(lamp)
    if (lit)
      mesh(group, new T.SphereGeometry(9), 0xffac25, at(0, 30)).material.emissive.setRGB(
        lit * 2,
        lit * 0.68,
        lit * 0.13,
      )
  }
}
export function clearParts(group: T.Group) {
  group.traverse((m) => {
    if (m instanceof T.Mesh) {
      m.geometry.dispose()
      m.material.dispose()
    }
  })
  group.clear()
}
