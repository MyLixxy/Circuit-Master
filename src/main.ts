import { createBoard } from './render/boardCanvas'

const canvas = document.querySelector('canvas')!
const board = createBoard(canvas)
board.resize()
window.addEventListener('resize', board.resize)

function track(event: PointerEvent) {
  const bounds = canvas.getBoundingClientRect()
  board.highlight(event.clientX - bounds.left, event.clientY - bounds.top)
}

canvas.addEventListener('pointerdown', event => {
  if (!event.isPrimary) return
  canvas.setPointerCapture(event.pointerId)
  track(event)
})

canvas.addEventListener('pointermove', event => {
  if (canvas.hasPointerCapture(event.pointerId)) track(event)
})
