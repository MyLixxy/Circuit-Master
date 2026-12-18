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
  voltages: [],
  target: 0,
  compression: 1,
  revision: 0,
  powered: false,
  victory: -10,
  pulse: -10,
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
  scene.voltages = [r.nodeVoltages['T+1'], Math.abs(r.partCurrents.R1 * scene.ohms), r.ledVoltage]
  scene.powered = powered
  scene.revision++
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
      (thermal.burnt ? 'LED' : 'R1') +
      ' at ' +
      (trip.ledCurrent * 1000).toFixed(1) +
      ' mA / ' +
      trip.resistorPower.toFixed(3) +
      ' W. Reset to retry.'
    : !powered
      ? 'Drag parts to move. Drag empty space to orbit. Pinch to zoom.'
      : r.short
        ? 'Short circuit · Separate the power rails.'
        : checks.victory
          ? '★  Level complete!  ★'
          : r.ledVoltage < -0.01
            ? 'Reversed · Flip the LED.'
            : r.state === 'OPEN'
              ? 'Open circuit · Check the jumper connections.'
              : r.ledCurrent < 0.015
                ? 'Dim · Try a lower resistance.'
                : 'Too bright · Increase resistance.'

  if (checks.victory && !status.classList.contains('win')) scene.victory = performance.now() / 1000
  if (!checks.victory) scene.victory = -10
  status.className = checks.victory ? 'win' : trip || r.short ? 'bad' : powered ? 'warn' : ''
  status.textContent = message
  el('ma').textContent = (r.state === 'FORWARD' ? r.ledCurrent * 1000 : 0).toFixed(2)
  el('powerW').textContent = watts.toFixed(3)
  el('meter').style.setProperty('--current', Math.max(0, Math.min(100, (r.ledCurrent / 0.03) * 100)) + '%')
  el('meter').style.setProperty('--watts', Math.min(100, (watts / 0.25) * 100) + '%')
  el('power').querySelector('span')!.textContent = powered ? 'Power OFF' : 'Power ON'
  el('power').setAttribute('aria-pressed', String(powered))
  for (const btn of el('choices').children)
    btn.setAttribute('aria-pressed', String(Number(btn.id) === scene.ohms))
}
for (const r of level.resistances) {
  const btn = document.createElement('button')
  btn.id = String(r)
  btn.textContent = r + ' Ω'
  const body = document.createElement('i')
  const colors =
    r === 100
      ? ['#793312', '#121319', '#793312']
      : r === 390
        ? ['#ff6415', '#fff', '#793312']
        : ['#af1812', '#af1812', '#af1812']
  colors.forEach((v, i) => body.style.setProperty('--' + 'abc'[i], v))
  btn.prepend(body)
  btn.onclick = () => {
    scene.selected = scene.parts.find((p) => p.type === 'resistor')
    scene.pulse = scene.time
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
  scene.selected = scene.parts.find((p) => p.type === 'led')!
  scene.selected.ends.reverse()
  scene.pulse = scene.time
  refresh()
}
el('reset').onclick = () => {
  powered = false
  thermal = cold
  scene.parts = parts()
  scene.selected = undefined
  scene.snap = undefined
  scene.smoke = []
  scene.ohms = defaultR
  refresh()
}

const morph = el('morph') as HTMLInputElement
function view(n: number) {
  scene.target = n / 100
  morph.value = String(n)
  document.body.classList.toggle('blue', n > 35)
  for (const b of document.querySelectorAll<HTMLButtonElement>('[data-mode]')) {
    b.setAttribute('aria-pressed', String(Number(b.dataset.mode) === Math.round(n / 50) * 50))
  }
}
for (const b of document.querySelectorAll<HTMLButtonElement>('[data-mode]'))
  b.onclick = () => view(Number(b.dataset.mode))
morph.oninput = () => view(morph.valueAsNumber)
view(0)
for (let i = 0; i < 24; i++) {
  const mote = document.createElement('i')
  mote.style.cssText =
    'left:' +
    Math.random() * 95 +
    '%;top:' +
    Math.random() * 95 +
    '%;animation-delay:-' +
    Math.random() * 7 +
    's'
  el('dust').append(mote)
}
document.fonts.ready.then(() => scene.revision++)
refresh()
start(el('game') as HTMLCanvasElement, scene, refresh, (now) => {
  scene.overload = watts > 0.25 || now < thermal.heatUntil
  scene.flash = now < thermal.flashUntil
  return thermal.smokeUntil
})
