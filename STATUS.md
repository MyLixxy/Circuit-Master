# Circuit-Master status

**Last updated 2026-12-17 (UTC)** · **Phase — Playable Milestone 1**

[Level 1](src/levels/one.ts), “Light the red LED”, is on `main` via [PR #2](https://github.com/MyLixxy/Circuit-Master/pull/2). It is the only playable level.

## Implemented

- Move parts and jumper ends on a 9 V breadboard. Choose 100, 390 or 2200 Ω, flip the LED, switch power or reset the circuit.
- Switch between Bench, X-Ray and Schematic views. Touch controls include a magnifier and two-finger pan and zoom.
- The simulation uses breadboard connections to calculate LED current and resistor power. It models overheating and LED burnout. A blown LED stays off until reset.
- The live checklist requires 15–20 mA, at most 0.25 W and no damaged parts. With the starting wiring, 390 Ω gives 17.5 mA and wins.

## Development workflow

[AGENTS.md](AGENTS.md) requires status updates before pushing and automatic PR creation or reuse. Merging into `main` requires Director approval.

## In progress

No additional feature work was confirmed in the checkout or open GitHub issues and pull requests at review time.

## Planned and approved work

[AGENT.md](AGENT.md) lists offline play and future Android packaging with Capacitor as project goals. Neither is implemented as a dedicated feature. No further feature approvals or delivery dates were found.

## Known bugs and limitations

- The solver supports one battery, one resistor and one LED with jumpers. A scorched resistor fails the checklist but still conducts.
- Possible display bug found during code review, untested in play. If the resistor scorches first and the LED blows later, the banner can show the first incident’s readings for the second failure.

## Proposed next priorities

These are suggestions awaiting approval.

1. Reproduce the two-failure case and add a regression test.
2. Check touch controls and frame rate on a budget Android phone.

## Latest local checks

On 2026-12-17 on `codex/status-workflow`, `npm run build` passed TypeScript checking and the Vite production build. `npm test` passed all 8 tests in 2 files.

Tests cover circuit behavior, damage, victory conditions and canvas pixel sizing. This run did not verify touch gestures, visual effects, Android performance or live GitHub Pages deployment.
