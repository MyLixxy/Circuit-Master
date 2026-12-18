import { eliminate } from './eliminate'

// SI units. Voltage is Va − Vb. Positive branch current flows from a to b.
export interface Branch {
  readonly id: string
  readonly a: string
  readonly b: string
  readonly kind: 'resistor' | 'voltage' | 'current'
  readonly value: number
}
export type Network = readonly Branch[]
export type Port = readonly [string, string]

function validate(network: Network) {
  const ids = new Set<string>()
  for (const { id, a, b, kind, value } of network) {
    if (!id || !a || !b || ids.has(id)) throw Error('Provide distinct branch IDs and named terminals')
    if (!Number.isFinite(value) || (kind === 'resistor' && !(value > 0 && Number.isFinite(1 / value))))
      throw Error('Use finite sources and positive finite resistances')
    ids.add(id)
  }
}

// Current sources transfer charge but do not fix relative potentials.
// Give each independent island one local reference and check its net injection.
function islands(net: Network, nodes: string[]) {
  const group = new Map(nodes.map((n) => [n, n]))
  for (const { kind, a, b } of net) {
    if (kind === 'current') continue
    const left = group.get(a)!,
      right = group.get(b)!
    if (left !== right) for (const [k, g] of group) if (g === right) group.set(k, left)
  }
  return group
}

export function solveDC(net: Network, ground = net[0]?.b) {
  validate(net)
  const nodes = [...new Set(net.flatMap((e) => [e.a, e.b]))]
  if (!nodes.includes(ground)) throw Error('Unknown reference node')
  const group = islands(net, nodes)
  const references = new Map(nodes.map((n) => [group.get(n)!, n]))
  references.set(group.get(ground)!, ground)
  const free = nodes.filter((n) => n !== references.get(group.get(n)!))
  const size = free.length + net.filter((e) => e.kind === 'voltage').length
  const m = Array.from({ length: size }, () => Array<number>(size + 1).fill(0))
  const injection = new Map<string, { balance: number; magnitude: number }>()
  const voltageRows = new Map<string, number>()
  for (const { kind, a, b, value, id } of net) {
    const k = free.length + voltageRows.size
    if (kind === 'voltage') {
      voltageRows.set(id, k)
      m[k][size] = value
    }
    for (const [x, y, sign] of [
      [a, b, 1],
      [b, a, -1],
    ] as const) {
      const i = free.indexOf(x),
        j = free.indexOf(y)
      if (kind === 'current' && group.get(a) !== group.get(b)) {
        const g = group.get(x)!
        const sum = injection.get(g) ?? { balance: 0, magnitude: 0 }
        sum.balance -= sign * value
        sum.magnitude += Math.abs(value)
        injection.set(g, sum)
      }
      if (i < 0) continue
      if (kind === 'voltage') {
        m[i][k] += sign
        m[k][i] += sign
      } else if (kind === 'current') m[i][size] -= sign * value
      else if (i !== j) {
        m[i][i] += 1 / value
        if (j >= 0) m[i][j] -= 1 / value
      }
    }
  }
  if ([...injection.values()].some((i) => Math.abs(i.balance) > 1e-12 * i.magnitude))
    throw Error('Floating current source has no return path')
  const solution = eliminate(m)
  if (!solution.every(Number.isFinite)) throw Error('No finite DC solution')
  const volts = new Map(nodes.map((n) => [n, solution[free.indexOf(n)] ?? 0]))
  function voltage(a: string, b = ground) {
    if (!group.has(a) || !group.has(b)) throw Error('Unknown probe node')
    if (group.get(a) !== group.get(b)) throw Error('Voltage between floating islands is undefined')
    return volts.get(a)! - volts.get(b)!
  }
  const amps = new Map(
    net.map(({ kind, id, a, b, value }) => [
      id,
      kind === 'current' ? value : kind === 'voltage' ? solution[voltageRows.get(id)!] : voltage(a, b) / value,
    ]),
  )
  function current(id: string) {
    if (!amps.has(id)) throw Error('Unknown branch')
    return amps.get(id)!
  }
  return { voltage, current }
}

// Use a fresh ID so virtual instruments never collide with authored parts.
export function connect(net: Network, [a, b]: Port, kind: Branch['kind'], value: number) {
  let id = 'probe'
  while (net.some((e) => e.id === id)) id += '_'
  return { id, circuit: [...net, { id, a, b, kind, value }] }
}
export function deactivate(net: Network): Network {
  return net.filter((e) => e.kind !== 'current').map((e) => (e.kind === 'voltage' ? { ...e, value: 0 } : e))
}
export function openCircuitVoltage(net: Network, [a, b]: Port) {
  return solveDC(net, b).voltage(a, b)
}
export function shortCircuitCurrent(net: Network, port: Port) {
  const { circuit, id } = connect(net, port, 'voltage', 0)
  return solveDC(circuit).current(id)
}
export function equivalentResistance(net: Network, [a, b]: Port) {
  validate(net)
  const passive = deactivate(net)
  const group = islands(passive, [a, b, ...passive.flatMap((e) => [e.a, e.b])])
  if (group.get(a) !== group.get(b)) return Infinity
  // Inject 1 A into a and return it through b. Vab / 1 A is the port resistance.
  const { circuit } = connect(passive, [b, a], 'current', 1)
  return solveDC(circuit, b).voltage(a, b)
}
