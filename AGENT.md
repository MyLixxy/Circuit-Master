# AGENTS.md — Circuit Lab (2.5D / 2D Android Web Game)

## Project Goal
Lightweight, offline-capable electronics learning game built for mobile Chrome (Android) and future Capacitor APK packaging. Players build circuits on a top-down 2.5D breadboard, toggle smoothly into an X-Ray and 2D schematic view, and energize the board to test real electrical and thermal physics.

## Tech Stack & Constraints
- Vite + TypeScript + HTML5 2D Canvas only (NO Three.js, NO heavy game engines).
- Zero external UI component libraries; keep bundle tiny and 60 FPS on budget Android phones.
- Keep every source file modular and under 250 lines.

## Folder Structure (Do Not Reorganize)
- `src/types.ts` — Shared immutable interfaces (BoardState, ComponentPart, SimResult, LevelConfig).
- `src/sim/mnaSolver.ts` — Pure Modified Nodal Analysis solver (no DOM/Canvas imports).
- `src/sim/thermalModel.ts` — Component heat, wattage limits, and burnout state.
- `src/render/boardCanvas.ts` — Unified 2.5D / X-Ray / 2D schematic HTML5 Canvas renderer.
- `src/input/touchController.ts` — 1-finger drag/wire + thumb magnifier loupe, 2-finger pan/zoom.
- `src/levels/` — JSON level definitions matching `LevelConfig`.
- `tests/` — Vitest unit tests for circuit physics and level pass conditions.

## Strict Rules for All AI Agents
1. NEVER rename or break exported types in `src/types.ts` unless explicitly instructed.
2. Keep simulation logic (`src/sim/`) 100% pure TypeScript so unit tests run headless.
3. Always handle `window.devicePixelRatio` cleanly for sharp mobile canvas rendering.
4. Before finishing any task, run `npm run build` and `npm test` and fix all errors.
5. After every completed development task, all coding agents must update the root `STATUS.md` in the same change. Refresh the date, affected sections and actual build and test results. Keep implemented, in-progress, approved and proposed work distinct. Only describe behavior as verified when a check actually covered it.

Follow the permanent review and approval workflow in [AGENTS.md](AGENTS.md).
