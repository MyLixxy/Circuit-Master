import type { LevelConfig } from '../types'
export const level: LevelConfig = {
  id: '1',
  title: 'Light the red LED',
  resistances: [100, 390, 2200],
  initialBoard: {
    powered: false,
    parts: [
      { id: 'V1', kind: 'battery', volts: 9, terminals: ['T+1', 'T-1'] },
      { id: 'W1', kind: 'wire', color: '#e5483f', terminals: ['T+2', 'A3'] },
      { id: 'W2', kind: 'wire', color: '#3b82e0', terminals: ['A9', 'T-10'] },
      { id: 'R1', kind: 'resistor', ohms: 2200, terminals: ['B3', 'B7'] },
      { id: 'D1', kind: 'led', terminals: ['D7', 'D9'] },
    ],
  },
}
