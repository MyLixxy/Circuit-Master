import { expect, test } from 'vitest'
import {
  solveDC,
  deactivate,
  equivalentResistance,
  shortCircuitCurrent,
  openCircuitVoltage,
  type Network,
  type Port,
} from '../src/sim/linear'
import { equivalent, convert, verify, loaded } from '../src/sim/equivalents'

const port: Port = ['a', 'b']
const net: Network = [
  { id: 'plus', kind: 'voltage', a: 'x', b: 'b', value: 12 },
  { id: 'minus', kind: 'voltage', a: 'b', b: 'y', value: 6 },
  { id: 'R1', kind: 'resistor', a: 'x', b: 'a', value: 1000 },
  { id: 'R2', kind: 'resistor', a: 'a', b: 'y', value: 2000 },
  { id: 'R3', kind: 'resistor', a: 'a', b: 'b', value: 2000 },
  { id: 'probe', kind: 'current', a: 'b', b: 'a', value: 0.004 },
  { id: 'probe_', kind: 'current', a: 'a', b: 'b', value: 0.001 },
]

test('independent sources, orientation, branch meters and Kirchhoff current balance', () => {
  const meter = solveDC(net, 'b')
  expect(meter.voltage('x', 'y')).toBeCloseTo(18, 11)
  expect(meter.voltage('a')).toBeCloseTo(6, 11)
  expect(meter.current('plus')).toBeCloseTo(-0.006, 11)
  expect(meter.current('R3')).toBeCloseTo(0.003, 11)
  for (const node of ['x', 'y', 'a', 'b']) {
    const sum = net.reduce((s, e) => s + meter.current(e.id) * (Number(e.a === node) - Number(e.b === node)), 0)
    expect(sum).toBeCloseTo(0, 11)
  }
  expect(() => meter.current('missing')).toThrow()
  expect(() => meter.voltage('missing')).toThrow()
})

test('open, short and resistance meters leave the original active network intact', () => {
  const initial = JSON.stringify(net)
  expect(openCircuitVoltage(net, port)).toBeCloseTo(6, 10)
  expect(shortCircuitCurrent(net, port)).toBeCloseTo(0.012, 10)
  expect(shortCircuitCurrent(net, ['b', 'a'])).toBeCloseTo(-0.012, 10)
  expect(equivalentResistance(net, port)).toBeCloseTo(500, 10)
  const passive = deactivate(net)
  expect(passive.filter((e) => e.kind === 'current')).toHaveLength(0)
  expect(passive.filter((e) => e.kind === 'voltage').map((e) => e.value)).toEqual([0, 0])
  expect(openCircuitVoltage(passive, port)).toBeCloseTo(0, 10)
  expect(JSON.stringify(net)).toEqual(initial)
})

test('both replacements produce the analytic load line even with reversed terminals', () => {
  for (const p of [port, ['b', 'a'] as const]) {
    const th = equivalent(net, p, 'thevenin'),
      n = equivalent(net, p, 'norton')
    expect(convert(th).value).toBeCloseTo(n.value, 11)
    expect(convert(n).value).toBeCloseTo(th.value, 11)
    for (const model of [th, n]) {
      for (const r of verify(net, p, model, [0.1, 50, 500, 10000, 1e6])) {
        expect(r.matches).toBe(true)
        const amps = (p === port ? 6 : -6) / (500 + r.ohms)
        expect(r.original.amps).toBeCloseTo(amps, 10)
        expect(r.replacement.volts).toBeCloseTo(amps * r.ohms, 10)
      }
      expect(verify(net, p, { ...model, ohms: 499 }, [500])[0].matches).toBe(false)
    }
  }
})

test('a floating bridge referenced at its midpoint gives zero cross current by symmetry', () => {
  const bridge: Network = [
    { id: 'v', a: 'a', b: 'b', kind: 'voltage', value: 6 },
    { id: 'r1', a: 'a', b: 'c', kind: 'resistor', value: 10 },
    { id: 'r2', a: 'b', b: 'c', kind: 'resistor', value: 10 },
    { id: 'r3', a: 'a', b: 'd', kind: 'resistor', value: 20 },
    { id: 'r4', a: 'b', b: 'd', kind: 'resistor', value: 20 },
  ]
  expect(solveDC(bridge, 'c').voltage('b')).toBeCloseTo(-3, 10)
  expect(shortCircuitCurrent(bridge, ['c', 'd'])).toBeCloseTo(0, 10)
  expect(equivalentResistance(bridge, ['c', 'd'])).toBeCloseTo(15, 10)
})

test('isolated passive islands, open ports and incompatible ideal sources', () => {
  const v = net[0],
    isolated = { ...net[2], id: 'isolated', a: 'z', b: 't' }
  const meter = solveDC([...net, isolated], 'b')
  expect(meter.current('isolated')).toBe(0)
  expect(() => meter.voltage('z')).toThrow(/floating/i)
  expect(equivalentResistance([isolated, v], ['t', 'b'])).toBe(Infinity)
  expect(equivalentResistance([v], ['x', 'b'])).toBeCloseTo(0, 10)
  expect(() => shortCircuitCurrent([v], ['x', 'b'])).toThrow(/singular/i)
  expect(() => equivalent([v], ['x', 'b'], 'norton')).toThrow()
  expect(() => solveDC([net[5]])).toThrow(/return path/)
  expect(() => solveDC([v, v])).toThrow(/distinct/)
  expect(() => loaded(net, port, 0)).toThrow()
  expect(() => loaded(net, port, NaN)).toThrow()
})

test('a tiny ideal current still needs a return path and cannot set an open voltage', () => {
  const tiny: Network = [{ id: 'I', kind: 'current', a: 'b', b: 'a', value: 1e-14 }]
  expect(() => openCircuitVoltage(tiny, port)).toThrow(/return path/)
  expect(shortCircuitCurrent(tiny, port)).toBe(1e-14)
  expect(equivalentResistance(tiny, port)).toBe(Infinity)
})
