export interface ComponentPart {
  readonly id: string
  readonly kind: 'wire' | 'resistor' | 'battery'
  readonly terminals: readonly [string, string]
}

export interface BoardState {
  readonly parts: readonly ComponentPart[]
  readonly powered: boolean
}

export interface SimResult {
  readonly nodeVoltages: Readonly<Record<string, number>>
  readonly partCurrents: Readonly<Record<string, number>>
}

export interface LevelConfig {
  readonly id: string
  readonly title: string
  readonly initialBoard: BoardState
}
