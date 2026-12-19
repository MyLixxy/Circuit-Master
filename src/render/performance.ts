// Keep the fractional deadline across refreshes (e.g. 60 on a 144 Hz display).
export function frameGate(target: number) {
  let next = 0
  return (ms: number) => {
    if (!target) return true
    const step = 1000 / target
    if (ms + 0.5 < next) return false
    next = (next && ms - next < step ? next : ms) + step
    return true
  }
}

export function summary(times: number[], elapsed: number) {
  const sorted = times.slice().sort((a, b) => a - b)
  return {
    fps: (1000 * times.length) / elapsed,
    mean: elapsed / times.length,
    p95: sorted[Math.ceil(times.length * 0.95) - 1],
    worst: sorted.at(-1)!,
  }
}

export function performancePanel() {
  const toggle = document.querySelector<HTMLButtonElement>('#fps')!
  const target = document.querySelector<HTMLSelectElement>('#target')!
  const sample = document.querySelector<HTMLButtonElement>('#sample')!
  const output = document.querySelector<HTMLElement>('#timing')!
  const param = new URLSearchParams(location.search).get('perf')
  let visible = param !== null
  target.value = param === '144' || param === '60' ? param : '0'
  let due = frameGate(Number(target.value))
  let mode: 'live' | 'sampling' | 'held' = 'live'
  let first = 0, previous = 0, updated = 0, draws = 0, scenes = 0
  const intervals: number[] = []
  let low = Infinity, high = 0, smallest = '', largest = ''

  function reset(record = false) {
    mode = record ? 'sampling' : 'live'
    due = frameGate(Number(target.value))
    first = previous = updated = draws = scenes = intervals.length = 0
    low = Infinity
    high = 0
    sample.textContent = record ? 'Cancel' : '15 s'
    output.textContent = record ? 'Sampling…' : 'Measuring…'
    toggle.setAttribute('aria-pressed', String(visible))
    target.hidden = sample.hidden = output.hidden = !visible
  }
  toggle.onclick = () => {
    visible = !visible
    reset()
  }
  target.onchange = () => reset()
  sample.onclick = () => reset(mode === 'live')
  document.addEventListener('visibilitychange', () => reset())
  window.addEventListener('resize', () => reset())
  reset()

  return {
    due: (ms: number) => due(ms),
    frame(gl: HTMLCanvasElement | undefined, fx: HTMLCanvasElement, scene: boolean, drawn: boolean) {
      if (!visible || mode === 'held' || document.hidden) return
      const now = performance.now()
      if (!previous) {
        first = previous = updated = now
        return
      }
      intervals.push(now - previous)
      previous = now
      if (drawn) draws++
      if (scene) scenes++
      const elapsed = now - first
      const buffer = gl ?? fx
      const pixels = buffer.width * buffer.height
      if (pixels < low) {
        low = pixels
        smallest = buffer.width + '×' + buffer.height
      }
      if (pixels > high) {
        high = pixels
        largest = buffer.width + '×' + buffer.height
      }
      const held = mode === 'sampling' && elapsed >= 15000
      if (!held && now - updated < 1000) return
      updated = now
      if (mode === 'sampling') sample.textContent = Math.ceil((15000 - elapsed) / 1000) + ' s ×'
      const stats = summary(intervals, elapsed)
      const rate = (n: number) => ((n * 1000) / elapsed).toFixed(1)
      output.textContent = [
        (held ? 'Held ' : '') + stats.fps.toFixed(1) + ' loop FPS · ' + rate(draws) + ' redraws/s',
        stats.mean.toFixed(2) + ' avg · ' + stats.p95.toFixed(2) + ' p95 · ' + stats.worst.toFixed(2) + ' max ms',
        (gl ? '3D ' : '2D ') + smallest + (low === high ? '' : ' – ' + largest),
        rate(scenes) + ' scene draws/s · FX ' + fx.width + '×' + fx.height + (draws ? '' : ' · cached'),
      ].join('\n')
      if (held) {
        mode = 'held'
        sample.textContent = 'Live'
      } else if (mode === 'live') {
        low = Infinity
        high = 0
        first = now
        draws = scenes = intervals.length = 0
      }
    },
  }
}
