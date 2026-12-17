export function pixelSize(cssSize: number, ratio: number): number {
  return Math.round(cssSize * ratio)
}

export function createBoard(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!
  const grid = document.createElement('canvas')
  const background = grid.getContext('2d')!

  function resize() {
    const ratio = window.devicePixelRatio || 1
    const width = canvas.clientWidth
    const height = canvas.clientHeight
    canvas.width = grid.width = pixelSize(width, ratio)
    canvas.height = grid.height = pixelSize(height, ratio)
    background.fillStyle = '#07131d'
    background.fillRect(0, 0, grid.width, grid.height)

    const dot = pixelSize(2, ratio)
    background.fillStyle = '#315160'
    for (let x = 12; x < width; x += 24) {
      for (let y = 12; y < height; y += 24) {
        if (Math.abs(y - height / 2) < 34 && Math.abs(x - width / 2) < 150) continue
        background.fillRect(pixelSize(x, ratio), pixelSize(y, ratio), dot, dot)
      }
    }

    background.scale(ratio, ratio)
    background.textAlign = 'center'
    background.textBaseline = 'middle'
    background.font = '600 21px system-ui'
    background.fillStyle = '#85ffda'
    background.fillText('Circuit-Master Ready', width / 2, height / 2, width * 0.9)
    ctx.drawImage(grid, 0, 0)
  }

  function highlight(x: number, y: number) {
    ctx.drawImage(grid, 0, 0)
    ctx.save()
    ctx.scale(canvas.width / canvas.clientWidth, canvas.height / canvas.clientHeight)
    ctx.strokeStyle = '#95ffe0'
    ctx.lineWidth = 2.5
    ctx.shadowColor = '#00ffbd'
    ctx.shadowBlur = 12 * window.devicePixelRatio
    ctx.beginPath()
    ctx.arc(x, y, 32, 0, 2 * Math.PI)
    ctx.stroke()
    ctx.restore()
  }

  return { resize, highlight }
}
