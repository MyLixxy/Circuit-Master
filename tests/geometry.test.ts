import { expect, test } from 'vitest'
import { targetDistance } from '../src/input/projection'
import { hole, HOLES } from '../src/sim/breadboard'
import { position, cable, pitch } from '../src/render/models'
import { PerspectiveCamera, Plane, Vector3, Raycaster, Vector2 } from 'three'

test('jumper arc meets both sockets above the deck', () => {
  const ends: [ReturnType<typeof hole>, ReturnType<typeof hole>] = [hole('T+2'), hole('A3')]
  const arc = cable({ type: 'wire', id: 'W1', ends, color: 'red' })
  expect(arc.getPoint(0)).toEqual(position(ends[0], 9))
  expect(arc.getPoint(1).distanceTo(position(ends[1], 9))).toBeLessThan(0.001)
  expect(arc.getPoint(0.5).z).toBeGreaterThan(30)
})
test('all sockets project back onto the rotated circuit plane', () => {
  const camera = new PerspectiveCamera(42, 1.65, 1, 4400)
  camera.position.set(210, -390, 430)
  camera.up.set(0, 0, 1)
  camera.lookAt(0, 0, 0)
  camera.updateMatrixWorld()
  const ray = new Raycaster()
  for (const h of HOLES) {
    const q = position(h).project(camera)
    ray.setFromCamera(new Vector2(q.x, q.y), camera)
    const v = ray.ray.intersectPlane(new Plane(new Vector3(0, 0, 1)), new Vector3())!
    expect(v.x + 180).toBeCloseTo(h.x)
    expect(223 - v.y / pitch).toBeCloseTo(h.y)
  }
})

test('rotated parts can be picked along their length but not beyond their tips', () => {
  const a = { x: 10, y: 20 },
    b = { x: 70, y: 100 }
  expect(targetDistance(40, 60, a, b)).toBe(0)
  expect(targetDistance(44, 57, a, b)).toBe(5)
  expect(targetDistance(76, 108, a, b)).toBe(10)
  expect(targetDistance(13, 24, a, a)).toBe(5)
})
