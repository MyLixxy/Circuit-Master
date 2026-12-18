# Circuit Master status

**Last updated 2026-12-18 (UTC)** · **Phase — Playable Milestone 1; 3D migration approved**

[Level 1](src/levels/one.ts), “Light the red LED”, is on `main` via [PR #2](https://github.com/MyLixxy/Circuit-Master/pull/2). It is the only playable level.

## Administrative updates

- Director approved Claude as L.A. (Lead Artist), reporting to the C.S.O., and granted the C.S.O. administrative documentation clearance. See AGENTS.md. No production code changes.

## Implemented

- The [cinematic workshop](docs/gameplay/README.md) adds a perspective board, animated electrical effects, live meters and responsive controls. Schematic view shows voltage readings when the lower board is free.
- Fixed the failure banner retaining an earlier resistor overload reading when the LED later burns out.

- Move parts and jumper ends on a 9 V breadboard. Choose 100, 390 or 2200 Ω, flip the LED, switch power or reset the circuit.
- Switch between Bench, X-Ray and Schematic views. Touch controls include a magnifier and two-finger pan and zoom.
- The simulation uses breadboard connections to calculate LED current and resistor power. It models overheating and LED burnout. A blown LED stays off until reset.
- The live checklist requires 15–20 mA, at most 0.25 W and no damaged parts. With the starting wiring, 390 Ω gives 17.5 mA and wins.

## In progress

No additional gameplay features are confirmed in progress.

## Planned and approved work

- Director approved moving production graphics to actual 3D on 2026-12-18. Preserve electrical simulation and existing gameplay. Three.js/WebGL is permitted under AGENTS.md; implementation and performance validation remain pending. The [standalone 3D prototype](prototype/Circuit_Master_3D_Prototype.html) is an exploratory reference, not production implementation.

Offline play and Android APK packaging with Capacitor remain project goals. Neither has a dedicated implementation or a confirmed delivery date.

## Known bugs and limitations

- The solver supports one battery, one resistor and one LED with jumpers. A scorched resistor fails the checklist but still conducts.
- Physical Android performance remains unverified. The smallest landscape layouts use compact controls.

## Proposed next priorities

1. Measure frame delivery and gesture accuracy on a budget Android phone, including zoom and view transitions.
2. Review small-screen legibility and target sizes on hardware.

## Latest local checks

On 2026-12-17, `npm run build` passed and `npm test` passed all 12 tests in 3 files. Tests include hole mapping under perspective and consecutive component failures.

Headless Chromium checked layouts at 12 sizes. Desktop and emulated phone interactions covered all views, moving parts and jumpers, zoom, pan, dim output, victory, reversal, burnout and reset. Steady powered play averaged about 60 animation callbacks per second in two four-second samples. See the [captures and timing details](docs/gameplay/README.md).
