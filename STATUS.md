# Circuit Master status

**Last updated 2026-12-19 (UTC)** · **Phase — Level 1 performance evaluation**

[Level 1](src/levels/one.ts), “Light the red LED”, is on `main` via [PR #2](https://github.com/MyLixxy/Circuit-Master/pull/2). It remains the independent starter workbench. Open Chapters for advanced lessons.

## Administrative updates

- Director approved Claude as L.A. (Lead Artist), reporting to the C.S.O., and granted the C.S.O. administrative documentation clearance. See AGENTS.md. No production code changes.

## Implemented

- [Pad 7 benchmark and test links](docs/3d/benchmark.md). Optional Web FPS panel with Auto, 60 and 144 targets, game and scene redraw counts, loop timing, buffer sizes and held 15-second samples. Web caching, camera resolution policy, chapter player and simulation are unchanged. The Android evaluation remains a separate experiment.

- [Prototype comparison and controls](docs/3d/README.md). Level 1 and Chapter 001 now share the approved prototype’s Three.js perspective camera, lighting, battery, breadboard, mat and component materials. The starter retains 12 active columns and the original rail mapping. The chapter uses 30 columns, fixed training sockets, projected labels and a tighter view beside the lesson.
- Drag empty space to orbit. Pinch or scroll to zoom, pan with two fingers while zoomed and use the circular arrow to recenter. Camera movement temporarily reduces pixel count. X-Ray reveals connected strips. Level 1 uses Canvas for effects, the schematic and compatibility fallback. Chapter 001 falls back to its interactive SVG schematic.

- [Chapter 001 · Thévenin and Norton](docs/chapter-001/README.md) includes two replayable tutorials and five challenges from guided practice through mastery. The 79 steps use synchronized 3D and schematic views, virtual meters, source deactivation, model assembly and load comparisons.
- The reusable chapter player offers direct chapter selection, ordered unlocks, saved checkpoints, contextual feedback, hints and a formula notebook. Progress is per browser. Tab storage is the fallback.
- The linear DC solver supports multiple resistors, independent voltage and current sources, signed measurements, port resistance, conversion and verification. The nonlinear LED solver retains its Level 1 behavior and shares the matrix routine.
- Fixed the failure banner retaining an earlier resistor overload reading when the LED later burns out.
- Move parts and jumper ends on a 9 V breadboard. Choose 100, 390 or 2200 Ω, flip the LED, switch power or reset the circuit.
- Switch between Bench, X-Ray and Schematic views. Touch controls include a magnifier and two-finger pan and zoom.
- The simulation uses breadboard connections to calculate LED current and resistor power. It models overheating and LED burnout. A blown LED stays off until reset.
- The live checklist requires 15–20 mA, at most 0.25 W and no damaged parts. With the starting wiring, 390 Ω gives 17.5 mA and wins.

## In progress

Physical Pad 7 comparison pending. No platform change approved.

## Planned and approved work

The Director approved the [interactive learning policy](AGENTS.md) on 2026-12-18. Future chapters follow the same difficulty sequence.

Offline play and Android APK packaging with Capacitor remain project goals. Neither has a dedicated implementation or a confirmed delivery date.

## Known bugs and limitations

- Level 1 models one battery, one resistor and one LED with jumpers. A scorched resistor fails the checklist but still conducts.
- Chapter 001 uses fixed training sockets. The general DC solver rejects singular ideal-source circuits. Both browser storage mechanisms being blocked prevents persistent unlocks.
- Physical Android performance remains unverified. The smallest landscape layouts use compact controls.

## Proposed next priorities

1. Measure frame delivery and gesture accuracy on a budget Android phone, including zoom and view transitions.
2. Review small-screen legibility and target sizes on hardware.

## Latest local checks

2026-12-19 UTC — Web build passed with the existing 557 kB shared chunk warning. All 36 tests passed across eight files. Chromium software WebGL verified cached idle, orbit buffer changes, jumper disconnect/reconnect, 390 Ω victory, a held powered sample, polarity, burnout, schematic, chapter panel isolation and 2D fallback. No Android or sustained hardware results yet.

## Earlier workbench checks

On 2026-12-18, `npm run build` passed with a Vite size warning for the shared Three.js chunk (557 kB, 139 kB gzip). `npm test` passed 27 tests across seven files, including rotated component picking, socket projection, circuit behavior, thermal limits and chapter progression.

- Chromium with software WebGL2 at 1280 × 768 completed all 79 chapter steps. Checks covered incorrect answers, unlocks, reload, replay, virtual measurements and both views.
- Level 1 checks covered opening and reconnecting a jumper and resistor, battery power, reversed polarity, dim output, 390 Ω victory, burnout, reset, orbit, zoom, X-Ray and schematic layout.
- Touch emulation at 390 × 844, 844 × 390 and 360 × 640 completed the Thévenin tutorial with a numerical retry and both loads. Additional checks covered pinch zoom, moving the resistor, recentering and orbiting from a chapter target without submitting an answer.
- With WebGL2 disabled, Level 1 reached victory and the chapter accepted a schematic tap. No physical Android frame-rate measurement was made.
