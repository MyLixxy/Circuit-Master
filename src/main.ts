import { level } from './levels/one'
import { solve } from './sim/mnaSolver'
import { cold, updateThermal, checklist } from './sim/thermalModel'
import { hole } from './sim/breadboard'
import { start } from './render/boardCanvas'
import type { Part, Scene } from './render/primitives'
import type { ComponentPart } from './types'

const el = (id: string) => document.getElementById(id)!
const initial = level.initialBoard.parts
function parts(): Part[] {
  return initial
    .filter((p) => p.kind !== 'battery')
    .map((p) => ({
      id: p.id,
      type: p.kind,
      color: p.kind === 'wire' ? p.color : '',
      ends: [hole(p.terminals[0]), hole(p.terminals[1])],
    }))
}
const defaultR = initial.find((p) => p.kind === 'resistor')!.ohms
const scene: Scene = {
  parts: parts(),
  viewMorph: 0,
  time: 0,
  view: { s: 1, x: 0, y: 0 },
  drag: null,
  smoke: [],
  overload: false,
  scorched: false,
  burnt: false,
  flash: false,
  brightness: 0,
  ohms: defaultR,
  flowing: false,
}
let powered = false,
  thermal = cold,
  watts = 0
function refresh() {
  const components = initial.map((p): ComponentPart => {
    if (p.kind === 'battery') return p
    const [a, b] = scene.parts.find((o) => o.id === p.id)!.ends
    const terminals = [a.id, b.id] as const
    return p.kind === 'resistor' ? { ...p, ohms: scene.ohms, terminals } : { ...p, terminals }
  })
  const r = solve({ parts: components, powered }, thermal.burnt)
  thermal = updateThermal(thermal, r, performance.now() / 1000)
  watts = r.resistorPower
  scene.burnt = thermal.burnt
  scene.scorched = thermal.scorched
  scene.flowing = r.state === 'FORWARD' || watts > 0.001
  scene.brightness = r.state === 'FORWARD' ? Math.min(1, r.ledCurrent / 0.0175) : 0
  const checks = checklist(r, thermal)
  for (const key of ['current', 'watts', 'intact'] as const) el(key).classList.toggle('pass', checks[key])
  const status = el('status')
  const trip = thermal.trip
  const message = trip
    ? 'Burnout · ' +
      (thermal.burnt ? 'LED blown' : 'R1 scorched') +
      ' at ' +
      (trip.ledCurrent * 1000).toFixed(1) +
      ' mA / ' +
      trip.resistorPower.toFixed(3) +
      ' W. Reset Circuit.'
    : !powered
      ? 'Choose R1 and power on. Drag parts or wire ends.'
      : r.short
        ? 'Short circuit · Separate the power rails.'
        : checks.victory
          ? 'Victory! Level 1 complete.'
          : r.ledVoltage < -0.01
            ? 'Reversed · Flip the LED.'
            : r.state === 'OPEN'
              ? 'Open circuit · Check the jumper connections.'
              : r.ledCurrent < 0.015
                ? 'Dim · Try a lower resistance.'
                : 'Too bright · Increase resistance.'
  status.className = checks.victory ? 'win' : trip || r.short ? 'bad' : ''
  status.textContent =
    message +
    '\n' +
    (r.state === 'FORWARD' ? r.ledCurrent * 1000 : 0).toFixed(2) +
    ' mA LED   ·   ' +
    watts.toFixed(3) +
    ' W R1'
  el('power').textContent = powered ? 'Power ON' : 'Power OFF'
  el('power').setAttribute('aria-pressed', String(powered))
  for (const btn of el('choices').children)
    btn.setAttribute('aria-pressed', String(Number(btn.id) === scene.ohms))
}
for (const r of level.resistances) {
  const btn = document.createElement('button')
  btn.id = String(r)
  btn.textContent = r + ' Ω'
  btn.onclick = () => {
    scene.ohms = r
    refresh()
  }
  el('choices').append(btn)
}
el('power').onclick = () => {
  powered = !powered
  refresh()
}
el('flip').onclick = () => {
  scene.parts.find((p) => p.type === 'led')!.ends.reverse()
  refresh()
}
el('reset').onclick = () => {
  powered = false
  thermal = cold
  scene.parts = parts()
  scene.smoke = []
  scene.ohms = defaultR
  refresh()
}
el('morph').oninput = () => {
  scene.viewMorph = (el('morph') as HTMLInputElement).valueAsNumber / 100
}
refresh()
start(document.querySelector('canvas')!, scene, refresh, (now) => {
  scene.overload = watts > 0.25 || now < thermal.heatUntil
  scene.flash = now < thermal.flashUntil
  return thermal.smokeUntil
})
