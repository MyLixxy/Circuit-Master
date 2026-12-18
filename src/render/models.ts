import * as T from 'three'
import type { Scene } from './primitives'
import type { Point } from '../types'

export const pitch = 0.442
export const position = (p: Point, z = 0) => new T.Vector3(p.x - 180, (223 - p.y) * pitch, z * 1.5)
const up = new T.Vector3(0, 1, 0)
export function mesh(group: T.Group, geo: T.BufferGeometry, color: number | string, pos: T.Vector3, metal = 0.13) {
  const obj = new T.Mesh(
    geo,
    new T.MeshStandardMaterial({ color, metalness: metal, roughness: metal > 0.5 ? 0.28 : 0.55 }),
  )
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

export function cable(p: Scene['parts'][number]) {
  const [a, b] = p.ends.map((h) => position(h, 9))
  const mid = a.clone().lerp(b, 0.5).setZ(32)
  return new T.CatmullRomCurve3([
    a,
    a.clone().lerp(mid, 0.38).setZ(26),
    mid,
    b.clone().lerp(mid, 0.38).setZ(26),
    b,
  ])
}

const colors = [0x181818, 0x744126, 0xc92320, 0xd97c22, 0xf8dc24, 0x09944f, 0x1e6ab2, 0x952e91, 0x888888, 0xffffff]
export function resistor(g: T.Group, a: T.Vector3, b: T.Vector3, value: number, burn = false, hot = false) {
  const mid = a.clone().lerp(b, 0.5)
  const axis = b.clone().sub(a).normalize(),
    scale = Math.min(1, a.distanceTo(b) / 101)
  const at = (d: number) =>
    mid
      .clone()
      .addScaledVector(axis, d * scale)
      .setZ(19.5)
  const tint = burn ? 0x503022 : 0xc8a06b
  for (const [p, sign] of [
    [a, -1],
    [b, 1],
  ] as const) {
    const bend = p.clone().setZ(17)
    rod(g, p, bend, 1.42, 0xb5b9b8, 0.8)
    rod(g, bend, at(sign * 26), 1.42, 0xb5b9b8, 0.8)
    const cap = mesh(g, new T.SphereGeometry(9.5, 24, 12), tint, at(sign * 26), 0)
    cap.quaternion.setFromUnitVectors(up, axis)
    cap.scale.y = scale
  }
  const body = rod(g, at(-27), at(27), 9.3, tint, 0)
  body.material.roughness = 0.62
  if (hot) body.material.emissive.setHex(0xff4600)
  const exp = Math.floor(Math.log10(value)) - 1,
    digits = Math.round(value / 10 ** exp)
  ;[colors[Math.floor(digits / 10)], colors[digits % 10], colors[exp], 0xb69a48].forEach((col, i) => {
    const x = -18 + i * 11.5
    rod(g, at(x - 2.3), at(x + 2.3), 9.87, col, i === 3 ? 0.45 : 0)
  })
}
export function assemble(g: T.Group, s: Scene) {
  for (const p of s.parts) {
    const [a, b] = p.ends.map((h) => position(h))
    if (p.type === 'resistor') resistor(g, a, b, s.ohms, s.scorched, s.overload)
    if (p.type === 'wire') {
      const color = p.id === 'W1' ? 0xb6231d : 0x305b9e
      mesh(g, new T.TubeGeometry(cable(p), 32, 2, 10), color, new T.Vector3(), 0)
      for (const h of [a, b]) rod(g, h, h.clone().setZ(13.6), 2.02, color, 0)
    }
    if (p.type !== 'led') continue
    const middle = a.clone().lerp(b, 0.5),
      at = (z: number) => middle.clone().setZ(z)
    for (const h of [a, b]) {
      rod(g, h, h.clone().setZ(13), 1.52, 0xb5b9b8, 0.8)
      rod(g, h.clone().setZ(13), h.clone().lerp(middle, 0.78).setZ(22), 1.52, 0xb5b9b8, 0.8)
    }
    const anode = a.clone().setZ(2)
    rod(g, anode, anode.clone().setZ(6), 3.7, 0xcc2722)
    const color = s.burnt ? 0x362522 : 0x9b1713
    const lit = s.flash ? 3 : s.brightness
    const lens = rod(g, at(20), at(40), 10.12, color, 0)
    const flange = rod(g, at(17), at(21), 12.32, color, 0)
    const dome = mesh(g, new T.SphereGeometry(10.12, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), color, at(40), 0)
    dome.rotation.x = Math.PI / 2
    for (const obj of [lens, flange, dome]) {
      obj.material.roughness = 0.22
      obj.material.emissive.setHex(0xff1905)
      obj.material.emissiveIntensity = lit * 1.94
    }
    const light = new T.PointLight(0xff2010, lit * 11293, 132)
    light.position.copy(at(45))
    g.add(light)
  }
}
export function clearParts(group: T.Group) {
  group.traverse((m) => {
    if (m instanceof T.Mesh) {
      m.geometry.dispose()
      m.material.map?.dispose()
      m.material.dispose()
    }
  })
  group.clear()
}
