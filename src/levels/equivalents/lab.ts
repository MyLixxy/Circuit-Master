import type { Branch, Network, Port } from '../../sim/linear'
import { deactivate, equivalentResistance, openCircuitVoltage, shortCircuitCurrent } from '../../sim/linear'
import type { Equivalent, Form } from '../../sim/equivalents'
import { construct, verify } from '../../sim/equivalents'

export const port: Port = ['A', 'B']
export function divider(volts: number, r1: number, r2: number, milliamps = 0, bias = 0): Network {
  const circuit: Branch[] = [
    { id: 'V1', kind: 'voltage', a: 'P', b: 'B', value: volts },
    { id: 'R1', kind: 'resistor', a: 'P', b: 'A', value: r1 },
    { id: 'R2', kind: 'resistor', a: 'A', b: bias ? 'Q' : 'B', value: r2 },
  ]
  if (bias) circuit.push({ id: 'V2', kind: 'voltage', a: 'Q', b: 'B', value: bias })
  if (milliamps) circuit.push({ id: 'I1', kind: 'current', a: 'B', b: 'A', value: milliamps / 1000 })
  return circuit
}

export interface Lab {
  net: Network
  probes?: 'A' | 'AB'
  selected?: string
  voltageOff?: boolean
  sourcesOff?: boolean
  meter?: 'V' | 'mA' | 'Ω'
  load?: number
  socket?: number
  model?: Equivalent
  assembly?: 'source' | 'resistor' | 'built'
  comparisons?: ReturnType<typeof verify>
}
export const fmt = (x: number) => String(+x.toFixed(3))

// Both the schematic and workbench use the same ports, branch values and switch state.
export function displayed(lab: Lab, original: boolean): Network {
  if (!original && lab.model) {
    const built = construct(lab.model, port)
    if (lab.assembly === 'source') return []
    return lab.assembly === 'resistor' ? built.slice(0, 1) : built
  }
  if (lab.sourcesOff) return deactivate(lab.net)
  return lab.net.map((e) => (lab.voltageOff && e.kind === 'voltage' ? { ...e, value: 0 } : e))
}
export function reading(lab: Lab) {
  switch (lab.meter) {
    case 'V':
      return fmt(openCircuitVoltage(lab.net, port)) + ' V'
    case 'mA':
      return fmt(shortCircuitCurrent(lab.net, port) * 1000) + ' mA'
    case 'Ω':
      return fmt(equivalentResistance(lab.net, port)) + ' Ω'
  }
}
export type { Form }
