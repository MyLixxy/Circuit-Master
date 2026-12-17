# Circuit Master

Circuit Master teaches electronics in Chrome on Android. Players build circuits on a top-down breadboard and apply power to explore electrical and thermal behavior.

## Leadership

- **Director** — Project owner, responsible for vision and final approval.
- **C.E.O. (Chief Engineering Officer)** — Codex handles implementation, testing, debugging and GitHub operations.
- **C.S.O. (Chief Strategy Officer)** — ChatGPT handles teaching, brainstorming, engineering guidance and game design.

## Technical constraints

- Use Vite, strict TypeScript and HTML5 2D Canvas only. No Three.js, heavy game engines or external UI component libraries.
- Keep the bundle small and target 60 FPS on budget Android phones. Account for `window.devicePixelRatio` for sharp rendering.
- Keep every source file modular and under 250 lines.

## Architecture

Preserve the existing folder structure.

- `src/main.ts` connects level data, simulation, controls and the live display.
- `src/types.ts` defines shared immutable types. Never rename or break exported types without explicit instructions.
- Keep `src/sim/` pure TypeScript with no DOM or Canvas imports so tests run headlessly. `src/sim/breadboard.ts` groups connected holes, `src/sim/mnaSolver.ts` solves the circuit using iterative Modified Nodal Analysis, and `src/sim/thermalModel.ts` tracks heat, wattage limits, burnout and pass conditions.
- `src/render/boardCanvas.ts` coordinates smooth transitions between 2.5D Bench, X-Ray and 2D Schematic views. Drawing helpers live in `src/render/surface.ts`, `src/render/components.ts` and `src/render/primitives.ts`.
- `src/input/touchController.ts` handles one-finger component and wire dragging, the magnifier and two-finger pan and zoom.
- `src/levels/one.ts` exports Level 1 as a typed `LevelConfig`. Keep new JSON level definitions in `src/levels/` and match that type.
- `tests/` contains Vitest checks for circuit physics, level outcomes and canvas sizing.

## Workflow for all coding agents

- Task approval authorizes implementation, testing, status updates, commits, pushes, PR creation or updates and merging into `main` without further routine approval.
- Request Director approval only for major architectural changes outside the approved scope, destructive operations or significant changes to project direction.
- Before finishing any task, run `npm run build` and `npm test`. Fix errors and rerun failed checks.
- After every completed development task, update [STATUS.md](STATUS.md) in the same change before pushing. Refresh the date, progress, bugs, plans and actual check results. Separate implemented, in-progress, approved and proposed work. Mark only tested behavior as verified.
- Push review-ready work and automatically open a PR. When continuing the same task, reuse the branch and update its existing PR.
- Automatically merge the PR into `main` once all required checks pass, conflicts are resolved and acceptance criteria are met. Respect GitHub branch protections and required reviews. Never bypass failed checks.
- Confirm the push succeeded before reporting publication. Verify the merge on `main` before reporting completion. Verify deployments separately.
- Keep documentation and reports concise. Report the PR link, branch, commit hash, test results and known issues.
