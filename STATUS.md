# Circuit Master status

**Last updated 2026-12-18 (UTC)** · **Phase — Shared 3D workbench**

[Level 1](src/levels/one.ts), “Light the red LED”, is on `main` via [PR #2](https://github.com/MyLixxy/Circuit-Master/pull/2). It remains the independent starter workbench. Open Chapters for advanced lessons.

## Godot experiment · Director review only

2026-12-18 UTC — [Evaluation 0.2](prototype/godot/README.md) adds optional live and 15-second frame measurements, an independent 144 FPS target and a guarded Android Surface request. High and Eco graphics and default caps remain unchanged. Godot 4.7.2 passed 1,014 powered configurations, headless and rendered workshop tests and a timed Linux software-rendered run. ARM64 release-template export with an evaluation key passed v2/v3 signature, permissions, SDK and alignment checks. Editor debug/ADB sockets were sandboxed. Branch npm build and 26 tests passed with the existing chunk warning. Pending Xiaomi Pad 7 installation, high refresh request, sustained performance and real touch tests. Keep this experiment separate.

Earlier baseline — [Standalone Level 1](prototype/godot/README.md) on the experimental branch. Production remains the web game. No migration or merge approved. Godot 4.7.2 circuit tests, Linux rendered input checks, Linux launch, Windows archive checks and Android APK signature verification passed. The production build passed with the existing chunk warning and all web tests passed (26 at the branch base, 27 on the separately checked e5eece4). Windows and Android runtime, hardware performance and audible output remain unverified. [Evaluation and proposed device checks](prototype/godot/EVALUATION.md).

## Administrative updates

- Director approved Claude as L.A. (Lead Artist), reporting to the C.S.O., and granted the C.S.O. administrative documentation clearance. See AGENTS.md. No production code changes.

## Implemented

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

No additional gameplay features are confirmed in progress.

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

On 2026-12-18, `npm run build` passed with a Vite size warning for the shared Three.js chunk (557 kB, 139 kB gzip). `npm test` passed 27 tests across seven files, including rotated component picking, socket projection, circuit behavior, thermal limits and chapter progression.

- Chromium with software WebGL2 at 1280 × 768 completed all 79 chapter steps. Checks covered incorrect answers, unlocks, reload, replay, virtual measurements and both views.
- Level 1 checks covered opening and reconnecting a jumper and resistor, battery power, reversed polarity, dim output, 390 Ω victory, burnout, reset, orbit, zoom, X-Ray and schematic layout.
- Touch emulation at 390 × 844, 844 × 390 and 360 × 640 completed the Thévenin tutorial with a numerical retry and both loads. Additional checks covered pinch zoom, moving the resistor, recentering and orbiting from a chapter target without submitting an answer.
- With WebGL2 disabled, Level 1 reached victory and the chapter accepted a schematic tap. No physical Android frame-rate measurement was made.
