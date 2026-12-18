import { connect, equivalentResistance, openCircuitVoltage, shortCircuitCurrent, solveDC } from './linear'
import type { Network, Port } from './linear'

export type Form = 'thevenin' | 'norton'
export interface Equivalent {
  form: Form
  value: number
  ohms: number
}
export function equivalent(net: Network, port: Port, form: Form): Equivalent {
  const ohms = equivalentResistance(net, port)
  if (!(ohms > 0 && Number.isFinite(ohms))) throw Error('Conversion requires a finite positive port resistance')
  const meter = form === 'thevenin' ? openCircuitVoltage : shortCircuitCurrent
  return { form, ohms, value: meter(net, port) }
}
export function convert({ form, value, ohms }: Equivalent): Equivalent {
  if (!(ohms > 0 && Number.isFinite(ohms))) throw Error('Invalid port resistance')
  return form === 'thevenin'
    ? { form: 'norton', value: value / ohms, ohms }
    : { form: 'thevenin', value: value * ohms, ohms }
}
export function construct({ form, value, ohms }: Equivalent, [a, b]: Port): Network {
  let middle = 'S'
  while (middle === a || middle === b) middle += '_'
  return form === 'thevenin'
    ? [
        { id: 'Vth', kind: 'voltage', a: middle, b, value },
        { id: 'Rth', kind: 'resistor', a: middle, b: a, value: ohms },
      ]
    : [
        { id: 'In', kind: 'current', a: b, b: a, value },
        { id: 'Rn', kind: 'resistor', a, b, value: ohms },
      ]
}
export function loaded(net: Network, port: Port, ohms: number) {
  const { id, circuit } = connect(net, port, 'resistor', ohms)
  const meter = solveDC(circuit, port[1])
  return { volts: meter.voltage(...port), amps: meter.current(id) }
}
export function verify(net: Network, port: Port, model: Equivalent, loads: readonly number[]) {
  if (!loads.length) throw Error('Choose at least one load')
  const built = construct(model, port)
  const close = (x: number, y: number) => Math.abs(x - y) <= 1e-12 + 1e-9 * Math.max(Math.abs(x), Math.abs(y))
  return loads.map((ohms) => {
    const original = loaded(net, port, ohms),
      replacement = loaded(built, port, ohms)
    return {
      ohms,
      original,
      replacement,
      matches: close(original.volts, replacement.volts) && close(original.amps, replacement.amps),
    }
  })
}
