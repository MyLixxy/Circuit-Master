import { trainer } from '../../render/trainer'
import { layout, type Device } from './layout'
import type { Lab } from './lab'

function symbol({ from: [x, y], to: [u, v], kind, name }: Device) {
  const cx = (x + u) / 2,
    cy = (y + v) / 2
  if (kind === 'post') return '<circle cx="' + cx + '" cy="' + cy + '" r="13" fill="#ffd078"/>'
  const span = (u - x + v - y) / 2
  const source = kind === 'current' || kind === 'voltage' || kind === 'meter'
  const gap = source ? 30 : kind === 'resistor' ? 40 : kind === 'link' ? 0 : 27
  let body = '<path d="M0 -' + span + 'V-' + gap + ' M0 ' + span + 'V' + gap + '"/>'
  if (kind === 'resistor') body += '<path d="M0-40l-14 7 28 13-28 13 28 14-28 13 28 13-14 7"/>'
  if (kind === 'open' || kind === 'socket') body += '<circle cy="-27" r="6"/><circle cy="27" r="6"/>'
  if (source) {
    body += '<circle r="30"/>'
    if (kind === 'current') body += '<path d="M0 18v-36l-11 11m11-11L11-7"/>'
    if (kind === 'voltage') body += '<path d="M-8 -12H8M0-20V-4M-8 12H8"/>'
    if (kind === 'meter')
      body += '<text y="9" text-anchor="middle">' + (name.endsWith('mA') ? 'A' : name.slice(-1)) + '</text>'
  }
  return '<g transform="translate(' + cx + ' ' + cy + ') rotate(' + (u === x ? 0 : -90) + ')">' + body + '</g>'
}
function button(p: Device, pick: (target: string) => void) {
  const b = document.createElement('button')
  const x = (p.from[0] + p.to[0]) / 2,
    y = (p.from[1] + p.to[1]) / 2
  const top = p.id === 'A' || p.to[0] !== p.from[0]
  const height = p.kind === 'post' ? 80 : 98
  b.style.left = (x + 10) / 7 + '%'
  b.style.top = (y + 10) / 3.8 + '%'
  b.style.height = height / 3.8 + '%'
  b.dataset.part = p.id
  b.className = [p.kind, top ? 'above' : '', p.selected ? 'lit' : ''].join(' ')
  const tag = document.createElement('span')
  tag.textContent = p.name
  b.appendChild(tag)
  b.onclick = () => pick(p.id)
  return b
}

export function workbench(root: HTMLElement, pick: (id: string) => void) {
  root.innerHTML = `<div class="instruments">
    <div class="toggle" id="perspective"><button>3D bench</button><button>Schematic</button></div>
    <div class="toggle" id="compare"><button>Original</button><button>Equivalent</button></div>
  </div>
  <div class="surface"><div id="fixture">
    <canvas aria-hidden="true"></canvas><svg aria-hidden="true" viewBox="-10 -10 700 380"></svg>
    <div id="targets" role="group" aria-label="Circuit parts"></div>
  </div></div><div class="readout"><div id="reading"></div>
    <div class="lens"><button aria-label="Zoom out">−</button><button aria-label="Center camera">⟳</button><button aria-label="Zoom in">+</button></div></div>`
  const canvas = root.querySelector('canvas')!,
    svg = root.querySelector('svg')!
  const render = trainer(canvas)
  const views = root.querySelectorAll<HTMLButtonElement>('#perspective button')
  const compare = root.querySelectorAll<HTMLButtonElement>('#compare button')
  let schematic = !render,
    original = false,
    lab: Lab
  if (!render) views[0].title = '3D requires WebGL 2'
  views[0].disabled = !render
  function draw() {
    const frame = layout(lab, original)
    root.querySelector<HTMLElement>('#compare')!.hidden = !lab.model
    views.forEach((b, i) => b.setAttribute('aria-pressed', String(i === +schematic)))
    compare.forEach((b, i) => b.setAttribute('aria-pressed', String(i === +!original)))
    canvas.hidden = schematic
    svg.style.display = schematic ? 'block' : 'none'
    if (schematic)
      svg.innerHTML =
        frame.wires.map(([a, b]) => '<path d="M' + a + ' L' + b + '"/>').join('') +
        frame.devices.map(symbol).join('')
    root.querySelector<HTMLElement>('.lens')!.hidden = schematic
    root.querySelector('#fixture')!.classList.toggle('spatial', !schematic)
    root.querySelector('#targets')!.replaceChildren(
      ...frame.devices.map((p) =>
        button(p, (id) => {
          if (original && lab.assembly && lab.assembly !== 'built') {
            original = false
            draw()
            return
          }
          pick(id)
        }),
      ),
    )
    if (!schematic) render!(frame)
    const meter = frame.devices.find((p) => p.kind === 'meter')
    const caption =
      lab.assembly && !original
        ? (lab.model?.form === 'thevenin' ? 'Thévenin' : 'Norton') + ' model'
        : lab.sourcesOff
          ? 'Sources deactivated'
          : 'Original network'
    root.querySelector('#reading')!.textContent =
      original && lab.assembly && lab.assembly !== 'built'
        ? 'Original · Tap to return to construction'
        : caption +
          '   ·   ' +
          (meter ? 'Meter  ' + meter.name : lab.load ? 'Load  ' + lab.load + ' Ω' : 'Load disconnected')
  }
  views.forEach(
    (b, i) =>
      (b.onclick = () => {
        schematic = !!i
        draw()
      }),
  )
  compare.forEach(
    (b, i) =>
      (b.onclick = () => {
        original = !i
        draw()
      }),
  )
  return (state: Lab) => {
    if (state.model !== lab?.model) original = false
    lab = state
    draw()
  }
}
