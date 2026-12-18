# Circuit Master status

**Last updated 2026-12-18 (UTC)** · **Phase — Playable Milestone 1; 3D workbench**

[Level 1](src/levels/one.ts), “Light the red LED”, is on `main` via [PR #2](https://github.com/MyLixxy/Circuit-Master/pull/2). It is the only playable level.

## Administrative updates

- Director approved Claude as L.A. (Lead Artist), reporting to the C.S.O., and granted the C.S.O. administrative documentation clearance. See AGENTS.md. No production code changes.

## Implemented

- [WebGL2 workbench and screenshots](docs/3d/README.md). Three.js renders the instrument, parts, lights and shadows. Drag empty space to orbit, or tap the circular arrow to recenter. X-Ray reveals the connected strips. Canvas handles the schematic, effects, and fallback on devices without WebGL2.
- Fixed the failure banner retaining an earlier resistor overload reading when the LED later burns out.

- Move parts and jumper ends on a 9 V breadboard. Choose 100, 390 or 2200 Ω, flip the LED, switch power or reset the circuit.
- Switch between Bench, X-Ray and Schematic views. Touch controls include a magnifier and two-finger pan and zoom.
- The simulation uses breadboard connections to calculate LED current and resistor power. It models overheating and LED burnout. A blown LED stays off until reset.
- The live checklist requires 15–20 mA, at most 0.25 W and no damaged parts. With the starting wiring, 390 Ω gives 17.5 mA and wins.

## In progress

No additional gameplay features are confirmed in progress.

## Planned and approved work

- Director approved the universal interactive chapter learning policy on 2026-12-18 (see AGENTS.md): what/how/why tutorials, guided practice, understanding tests, calculation challenges, expert and mastery stages, direct chapter access with within-chapter progression, and explanatory feedback. Not yet implemented.
- First advanced chapter: Thévenin and Norton equivalents. Requires generalized linear DC solver support for multiple resistors and independent voltage/current sources, virtual measurements, equivalent construction and load verification. Implementation pending.

Offline play and Android APK packaging with Capacitor remain project goals. Neither has a dedicated implementation or a confirmed delivery date.

## Known bugs and limitations

- The solver supports one battery, one resistor and one LED with jumpers. A scorched resistor fails the checklist but still conducts.
- Physical Android performance remains unverified. The smallest landscape layouts use compact controls.

## Proposed next priorities

1. Measure frame delivery and gesture accuracy on a budget Android phone, including zoom and view transitions.
2. Review small-screen legibility and target sizes on hardware.

## Latest local checks

On 2026-12-18, the production build passed with a Vite size warning (589 kB JavaScript, 153 kB gzip). All 14 tests passed, including socket projection and wire geometry.

Chromium with SwiftShader at 1280 × 768 and touch emulation at 390 × 844 covered component placement after orbiting, jumper disconnection and reconnection, view switching, reversal, dim output, victory, burnout and reset. Steady powered play averaged about 60 animation callbacks/s over three seconds with the 3D layer cached. A four-second desktop orbit sample improved from 7.2 to 13.8 callbacks/s with reduced resolution during movement. These are software-renderer measurements only.
