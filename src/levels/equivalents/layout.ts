import { displayed, fmt, reading, type Lab } from './lab'
import type { Branch } from '../../sim/linear'

export type XY = [number, number]
export interface Device {
  id: string
  kind: Branch['kind'] | 'meter' | 'post' | 'socket' | 'open' | 'link'
  name: string
  from: XY
  to: XY
  selected?: boolean
  value?: number
}
export interface Layout {
  wires: [XY, XY][]
  devices: Device[]
}

export function layout(lab: Lab, original: boolean): Layout {
  const devices: Device[] = [],
    wires: Layout['wires'] = []
  const net = displayed(lab, original)
  const model = !original && lab.model
  const top = 70,
    low = 290,
    left = 70,
    middle = 264,
    right = 604
  const post = (id: string, y: number, selected: boolean) =>
    devices.push({ id, kind: 'post', name: id, from: [486, y], to: [486, y], selected })
  const socket = (id: string, name: string, from: XY, to: XY) =>
    devices.push({ id, kind: 'socket', name, from, to })
  function part(id: string, from: XY, to: XY) {
    const e = net.find((e) => e.id === id)
    if (!e) {
      devices.push({ id, name: id + ' open', kind: 'open', from, to })
      return
    }
    const { value, kind } = e
    const name =
      id + ' ' + (kind === 'current' ? fmt(value * 1000) + 'mA' : fmt(value) + (kind === 'resistor' ? 'Ω' : 'V'))
    devices.push({
      id,
      name,
      kind: kind === 'voltage' && !value ? 'link' : kind,
      from,
      to,
      value,
      selected: lab.selected === id,
    })
  }
  const first: XY = [left, top],
    last: XY = [left, low],
    junction: XY = [middle, top]
  wires.push([last, [right, low]], [junction, [right, top]])
  post('A', top, !!lab.probes)
  post('B', low, lab.probes === 'AB')
  if (model) {
    if (lab.assembly === 'source') socket('source', 'Source', first, last)
    else part(model.form === 'thevenin' ? 'Vth' : 'In', first, last)
    if (lab.assembly === 'resistor') {
      socket('series', 'Series', first, junction)
      socket('parallel', 'Parallel', [348, top], [348, low])
    } else if (lab.assembly === 'built') {
      if (model.form === 'thevenin') part('Rth', first, junction)
      else {
        wires.push([first, junction])
        part('Rn', [348, top], [348, low])
      }
    }
  } else {
    part('V1', first, last)
    part('R1', first, junction)
    const bias = net.some((e) => e.id === 'V2')
    part('R2', junction, [middle, bias ? 180 : low])
    if (bias) part('V2', [middle, 180], [middle, low])
    if (lab.net.some((e) => e.id === 'I1')) part('I1', [382, top], [382, low])
  }
  const from: XY = [right, top],
    to: XY = [right, low]
  if (lab.load)
    devices.push({ id: 'RL', name: 'RL ' + lab.load + 'Ω', kind: 'resistor', from, to, value: lab.load })
  else if (lab.socket) socket('RL', lab.socket + 'Ω', from, to)
  else if (lab.meter) devices.push({ id: 'meter', kind: 'meter', name: reading(lab)!, from, to })
  else devices.push({ id: 'RL', kind: 'open', name: 'Open', from, to })
  return { wires, devices }
}
