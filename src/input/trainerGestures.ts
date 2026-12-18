import type { bench } from '../render/bench'

export function gestures(
  root: HTMLElement,
  lab: NonNullable<ReturnType<typeof bench>>,
  render: (zoom: number, x: number, y: number, moving: boolean) => void,
) {
  const active = new Map<number, PointerEvent>()
  let zoom = 1,
    x = 0,
    y = 0,
    moved = false,
    timer = 0,
    frame = 0
  let start: PointerEvent
  function draw(moving = false) {
    const bound = (n: number, size: number) => Math.max(-size / 2, Math.min(size / 2, n))
    x = bound(x, root.clientWidth * (zoom - 1))
    y = bound(y, root.clientHeight * (zoom - 1))
    render(zoom, x, y, moving)
  }
  function update() {
    if (!frame)
      frame = requestAnimationFrame(() => {
        frame = 0
        draw(true)
      })
    clearTimeout(timer)
    timer = window.setTimeout(() => draw(), 165)
  }
  function scale(factor: number) {
    zoom = Math.max(1, Math.min(2.6, zoom * factor))
  }
  function pair() {
    const [a, b] = active.values()
    return {
      x: (a.clientX + b.clientX) / 2,
      y: (a.clientY + b.clientY) / 2,
      d: Math.max(1, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)),
    }
  }
  const enabled = () => !root.querySelector('canvas')!.hidden
  root.onpointerdown = (e) => {
    if (!enabled()) return
    start = e
    moved = active.size > 0
    active.set(e.pointerId, e)
    const el = e.target as HTMLElement
    ;(el.closest('button') ?? root).setPointerCapture(e.pointerId)
  }
  root.onpointermove = (e) => {
    const old = active.get(e.pointerId)
    if (!old) return
    if (active.size >= 2) {
      const a = pair()
      active.set(e.pointerId, e)
      const b = pair()
      const bounds = root.getBoundingClientRect(),
        previous = zoom
      scale(b.d / a.d)
      const cx = bounds.left + bounds.width / 2,
        cy = bounds.top + bounds.height / 2
      x = b.x - cx - ((a.x - cx - x) * zoom) / previous
      y = b.y - cy - ((a.y - cy - y) * zoom) / previous
    } else {
      if (!moved && Math.hypot(e.clientX - start.clientX, e.clientY - start.clientY) < 6) return
      moved = true
      lab.orbit(e.clientX - old.clientX, e.clientY - old.clientY)
      active.set(e.pointerId, e)
    }
    update()
  }
  root.onlostpointercapture = (e) => {
    active.delete(e.pointerId)
  }
  root.addEventListener(
    'click',
    (e) => {
      if (enabled() && e.detail && moved) e.stopPropagation()
    },
    true,
  )
  root.onwheel = (e) => {
    if (!enabled()) return
    e.preventDefault()
    scale(Math.exp(-e.deltaY * 0.001))
    update()
  }
  const controls = root.closest('#instrument')!.querySelectorAll<HTMLButtonElement>('.lens button')
  controls.forEach(
    (b, i) =>
      (b.onclick = () => {
        if (i === 1) {
          zoom = 1
          x = y = 0
          lab.home()
        } else scale(i === 0 ? 1 / 1.25 : 1.25)
        update()
      }),
  )
  return () => draw()
}
