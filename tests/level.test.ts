import { expect, test } from 'vitest'
import { level } from '../src/levels/one'
import { solve } from '../src/sim/mnaSolver'
import { hole } from '../src/sim/breadboard'
import { checklist, cold, updateThermal } from '../src/sim/thermalModel'
import type { BoardState, ComponentPart } from '../src/types'

function circuit(ohms: number, move: Record<string, readonly [string, string]> = {}): BoardState {
  const parts = level.initialBoard.parts.map((p): ComponentPart => {
    const terminals = move[p.id] ?? p.terminals
    return p.kind === 'resistor' ? { ...p, terminals, ohms } : { ...p, terminals }
  })
  return { powered: true, parts }
}
test.each([
  [2200, 3.167421, 2.031674, 0.02207162],
  [390, 17.5, 2.175, 0.1194375],
])('%i Ω forward operation', (ohms, ma, v, w) => {
  const r = solve(circuit(ohms))
  expect(r.state).toBe('FORWARD')
  expect(r.ledCurrent * 1000).toBeCloseTo(ma, 6)
  expect(r.ledVoltage).toBeCloseTo(v, 6)
  expect(r.resistorPower).toBeCloseTo(w, 8)
  expect(r.nodeVoltages['T+1']).toBeCloseTo(9, 10)
  expect(r.partCurrents.V1).toBeCloseTo(-r.ledCurrent, 10)
  expect(checklist(r, cold).victory).toBe(ohms === 390)
})
test('trip captures peak, solves open and latches until reset', () => {
  const r = solve(circuit(100))
  expect(r.trip?.ledCurrent! * 1000).toBeCloseTo(63.636364, 6)
  expect(r.trip?.ledVoltage).toBeCloseTo(2.636364, 6)
  expect(r.trip?.resistorPower).toBeCloseTo(0.40495868, 8)
  expect(r.state).toBe('BURNOUT')
  expect(r.ledCurrent).toBeCloseTo(8.99991e-7, 12)
  expect(r.ledVoltage).toBeCloseTo(8.99991, 6)
  expect(r.resistorPower).toBeCloseTo(8.09984e-11, 15)
  const t = updateThermal(cold, r, 1)
  expect(t).toMatchObject({ burnt: true, scorched: true, flashUntil: 1.2, smokeUntil: 3 })
  const off = updateThermal(t, solve(level.initialBoard, t.burnt), 4)
  const retry = solve(circuit(390), off.burnt)
  expect(retry.state).toBe('BURNOUT')
  expect(retry.trip).toBeUndefined()
  expect(checklist(retry, off).victory).toBe(false)
  expect(solve(circuit(390), cold.burnt).state).toBe('FORWARD')
})
test('reverse bias has signed leakage', () => {
  const r = solve(circuit(390, { D1: ['D9', 'D7'] }))
  expect(r.state).toBe('OPEN')
  expect(r.ledVoltage).toBeCloseTo(-8.999649, 6)
  expect(r.ledCurrent).toBeCloseTo(-8.99965e-7, 12)
  expect(r.resistorPower).toBeCloseTo(3.15875e-10, 15)
})
test('rails span columns, strips stop at the trench', () => {
  expect(hole('J3').node).toBe(hole('F3').node)
  expect(hole('T+1').node).not.toBe(hole('B+1').node)
  expect(solve(circuit(390, { W1: ['T+12', 'E3'] })).ledCurrent).toBeCloseTo(0.0175, 8)
  for (const id of ['A4', 'F3', 'J3'])
    expect(solve(circuit(390, { W1: ['T+12', id] })).ledCurrent).toBeCloseTo(0, 10)
})
test('protection disconnects a shorted battery', () => {
  expect(solve(circuit(390, { W1: ['T+2', 'T-2'] }))).toMatchObject({ short: true, ledCurrent: 0 })
})
test('resistor across supply scorches independently of LED', () => {
  const r = solve(circuit(100, { R1: ['B3', 'B9'] }))
  expect(r.resistorPower).toBeCloseTo(0.81)
  expect(updateThermal(cold, r, 0)).toMatchObject({ scorched: true, burnt: false })
})

test('a later LED failure displays its own trip rather than an earlier resistor overload', () => {
  const hot = updateThermal(cold, solve(circuit(100, { R1: ['B3', 'B9'] })), 1)
  const blown = updateThermal(hot, solve(circuit(100)), 2)
  expect(blown.trip?.ledCurrent).toBeCloseTo(7 / 110, 8)
  expect(blown.trip?.resistorPower).toBeCloseTo(0.40495868, 8)
  expect(updateThermal(blown, solve(level.initialBoard, true), 3).trip).toEqual(blown.trip)
})
