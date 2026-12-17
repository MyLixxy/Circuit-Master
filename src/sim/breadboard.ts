import type { BreadboardHole, BoardState } from '../types'
export const RAIL: Record<string, number> = { 'T+': 26, 'T-': 48, 'B+': 398, 'B-': 420 }
export const COLY = [94, 120, 146, 172, 198, 250, 276, 302, 328, 354]
export const rowX = (r: number) => 37 + r * 26
export const HOLES: BreadboardHole[] = []
for (let r = 0; r < 12; r++) {
  const x = rowX(r),
    n = r + 1
  for (const [node, y] of Object.entries(RAIL))
    HOLES.push({
      x,
      y,
      node,
      id: node + n,
      label: (node[0] === 'T' ? 'Top ' : 'Bottom ') + node[1] + ' rail · ' + n,
    })
  COLY.forEach((y, i) => {
    const id = 'ABCDEFGHIJ'[i] + n
    HOLES.push({ x, y, id, node: (i < 5 ? 'A' : 'F') + n, label: id })
  })
}
export function hole(id: string) {
  const h = HOLES.find((h) => h.id === id)
  if (!h) throw Error('Unknown hole ' + id)
  return h
}
export function netlist(board: BoardState) {
  const nets = new Map(HOLES.map((h) => [h.node, h.node]))
  const net = (id: string) => nets.get(hole(id).node)!
  for (const p of board.parts)
    if (p.kind === 'wire') {
      const [a, b] = p.terminals.map(net)
      for (const [key, value] of nets) if (value === b) nets.set(key, a)
    }
  return net
}
