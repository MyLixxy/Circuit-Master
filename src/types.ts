export interface Point {
  readonly x: number
  readonly y: number
}
export interface BreadboardHole extends Point {
  readonly id: string
  readonly node: string
  readonly label: string
}
export type ComponentPart = {
  readonly id: string
  readonly terminals: readonly [string, string]
} & (
  | { readonly kind: 'battery'; readonly volts: number }
  | { readonly kind: 'resistor'; readonly ohms: number }
  | { readonly kind: 'led' }
  | { readonly kind: 'wire'; readonly color: string }
)
export interface BoardState {
  readonly parts: readonly ComponentPart[]
  readonly powered: boolean
}
export interface LevelConfig {
  readonly id: string
  readonly title: string
  readonly initialBoard: BoardState
  readonly resistances: readonly number[]
}
export interface Reading {
  readonly ledCurrent: number
  readonly ledVoltage: number
  readonly resistorPower: number
}
export interface SimResult extends Reading {
  readonly nodeVoltages: Readonly<Record<string, number>>
  readonly partCurrents: Readonly<Record<string, number>>
  readonly state: 'OPEN' | 'FORWARD' | 'BURNOUT'
  readonly trip?: Reading
  readonly short: boolean
}
export interface ThermalState {
  readonly burnt: boolean
  readonly scorched: boolean
  readonly flashUntil: number
  readonly smokeUntil: number
  readonly heatUntil: number
  readonly trip?: Reading
}
