import type { BoardState, Reading, SimResult } from '../types'
import { netlist } from './breadboard'

function eliminate(rows: number[][]) {
  for (let i = 0; i < rows.length; i++) {
    let pivot = i
    for (let j = i + 1; j < rows.length; j++) if (Math.abs(rows[j][i]) > Math.abs(rows[pivot][i])) pivot = j
    ;[rows[i], rows[pivot]] = [rows[pivot], rows[i]]
    const d = rows[i][i]
    if (!d) throw Error('Singular circuit')
    rows[i] = rows[i].map((v) => v / d)
    rows.forEach((r, j) => {
      if (i !== j) rows[j] = r.map((v, k) => v - r[i] * rows[i][k])
    })
  }
  return rows.map((r) => r[rows.length])
}

// One ideal source, one resistor and one LED. Jumpers collapse equipotential strips.
export function solve(board: BoardState, burnt = false): SimResult {
  const source = board.parts.find((p) => p.kind === 'battery')
  const resistor = board.parts.find((p) => p.kind === 'resistor')
  const led = board.parts.find((p) => p.kind === 'led')
  if (!source || !resistor || !led) throw Error('Incomplete Level 1 inventory')
  const net = netlist(board)
  const [plus, ground] = source.terminals.map(net)
  const [u, v] = resistor.terminals.map(net)
  const [a, k] = led.terminals.map(net)
  const short = plus === ground && board.powered
  const supply = board.powered && !short ? source.volts : 0
  // Floating islands carry no current. Give them a zero reference outside the matrix.
  const live = new Set([plus, ground])
  for (let i = 0; i < 2; i++)
    for (const [l, r] of [
      [u, v],
      [a, k],
    ]) {
      if (live.has(l) || live.has(r)) {
        live.add(l)
        live.add(r)
      }
    }
  live.delete(ground)
  const nodes = [...live],
    n = nodes.length
  let state: SimResult['state'] = burnt ? 'BURNOUT' : 'OPEN'
  let trip: Reading | undefined
  for (let iteration = 0; iteration < 10; iteration++) {
    const matrix = Array.from({ length: n + 1 }, () => Array<number>(n + 2).fill(0))
    function stamp(left: string, right: string, g: number, offset = 0) {
      const l = nodes.indexOf(left),
        r = nodes.indexOf(right)
      for (const [i, j, sign] of [
        [l, r, 1],
        [r, l, -1],
      ])
        if (i >= 0) {
          matrix[i][i] += g
          if (j >= 0) matrix[i][j] -= g
          matrix[i][n + 1] += sign * g * offset
        }
    }
    stamp(u, v, 1 / resistor.ohms)
    if (n) matrix[0][n] = matrix[n][0] = 1
    else matrix[n][n] = 1 // disconnected protection for a shorted supply
    matrix[n][n + 1] = supply
    const forward = state === 'FORWARD'
    stamp(a, k, forward ? 0.1 : 1e-7, forward ? 2 : 0)
    const x = eliminate(matrix)
    const voltage = (node: string) => x[nodes.indexOf(node)] ?? 0
    const ledVoltage = voltage(a) - voltage(k)
    const ledCurrent = forward ? (ledVoltage - 2) / 10 : ledVoltage / 1e7
    const ir = (voltage(u) - voltage(v)) / resistor.ohms
    const resistorPower = ir * ir * resistor.ohms
    if (state === 'OPEN' && ledVoltage >= 2) {
      state = 'FORWARD'
      continue
    }
    if (forward && ledCurrent > 0.03) {
      trip = { ledCurrent, ledVoltage, resistorPower }
      state = 'BURNOUT'
      continue
    }
    if (forward && ledVoltage < 2) {
      state = 'OPEN'
      continue
    }
    const nodeVoltages: Record<string, number> = {}
    for (const part of board.parts) for (const id of part.terminals) nodeVoltages[id] = voltage(net(id))
    return {
      state,
      trip,
      short,
      ledVoltage,
      ledCurrent,
      resistorPower,
      nodeVoltages,
      partCurrents: { [source.id]: x[n], [resistor.id]: ir, [led.id]: ledCurrent },
    }
  }
  throw Error('LED did not converge in 10 iterations')
}
