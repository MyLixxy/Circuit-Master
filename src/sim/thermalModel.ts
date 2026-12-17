import type { SimResult, ThermalState } from '../types'
export const cold: ThermalState = {
  burnt: false,
  scorched: false,
  flashUntil: 0,
  smokeUntil: 0,
  heatUntil: 0,
}
export function updateThermal(t: ThermalState, r: SimResult, now: number): ThermalState {
  const flash = !t.burnt && r.state === 'BURNOUT'
  const hot = (r.trip ?? r).resistorPower > 0.25
  return {
    burnt: t.burnt || flash,
    scorched: t.scorched || hot,
    flashUntil: flash ? now + 0.2 : t.flashUntil,
    smokeUntil: flash ? now + 2 : t.smokeUntil,
    heatUntil: hot ? now + 2 : t.heatUntil,
    trip: t.trip ?? r.trip ?? (hot ? r : undefined),
  }
}
export function checklist(r: SimResult, t: ThermalState) {
  const current = r.state === 'FORWARD' && r.ledCurrent >= 0.015 && r.ledCurrent <= 0.02
  const watts = r.resistorPower <= 0.25
  const intact = !t.burnt && !t.scorched
  return { current, watts, intact, victory: current && watts && intact && !r.short }
}
