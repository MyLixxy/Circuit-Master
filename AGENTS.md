# Circuit Master

Circuit Master teaches electronics in Chrome on Android. Players build circuits on an interactive breadboard and apply power to explore electrical and thermal behavior.

## Leadership

### Tier I — Director

- **Director** — Project owner, responsible for vision and final approval.

### Tier II — Officers

- **C.E.O. (Chief Engineering Officer)** — Codex retains exclusive responsibility for production code, implementation, testing, debugging and technical development.
- **C.S.O. (Chief Strategy Officer)** — ChatGPT handles teaching, brainstorming, engineering guidance, game design and administrative repository documentation.

### Tier III — Specialists

- **L.A. (Lead Artist)** — Claude reports to the C.S.O. and handles artistic exploration, visual identity, graphics and interactive prototypes. Read-only GitHub access; no production implementation or repository writes. Check AGENTS.md, STATUS.md and relevant source files before artistic assignments. Use free-tier services only. The Director approves artistic direction; the C.S.O. reviews handoffs and the C.E.O. implements approved designs.

## Administrative clearance

- The C.S.O. may directly edit administrative documentation, leadership structures, responsibilities and project policies. Director approval authorizes associated commits, pushes, PRs and merges without additional routine approval, subject to repository protections and required checks.
- The C.S.O. must verify changes before reporting completion and must not modify production code or write full multi-file implementations.
- Avoid delegating administrative tasks to the C.E.O. when the C.S.O. can complete them directly.

## C.S.O. engineering assignment protocol (Director-approved 2026-12-18)

- Optimize for verified results and efficient usage. Check AGENTS.md, STATUS.md and only relevant source files before proposing engineering assignments.
- Begin each C.E.O. assignment with a recommended Astra reasoning level (LOW, MEDIUM, HIGH or EXTRA HIGH) and a brief justification, outside the copy-paste prompt. Default to MEDIUM for routine engineering; use LOW for simple changes, HIGH for complex work and EXTRA HIGH only for exceptional reasoning demands. Do not recommend or require Persistent mode.
- After Director approval, provide one concise, copy-paste assignment specifying the goal, relevant context, task-specific constraints, observable acceptance criteria and permitted autonomy. Omit sections that add no value.
- Do not repeat standing repository rules, invent unnecessary personas, prescribe implementation steps without a technical need, or demand exhaustive repository reading. Let the C.E.O. choose implementation methods within approved scope.
- Match verification depth to risk while respecting mandatory repository checks. Require evidence, concise results and disclosure of blockers; never treat untested behavior as verified. Prefer a fresh thread for unrelated work and existing context for related follow-ups.
- This protocol does not relax existing architecture, approval, testing or publication requirements.

## Technical constraints

- Use Vite and strict TypeScript. Director-approved direction (2026-12-18): actual 3D rendering for the game workshop, with realistic materials, lighting and geometry. Three.js/WebGL is permitted; the C.E.O. selects and validates the implementation. Canvas 2D remains permitted for schematic views and supporting UI. Avoid heavy game engines and external UI component libraries.
- Keep the bundle small and target 60 FPS on budget Android phones. Account for `window.devicePixelRatio` for sharp rendering.
- Keep every source file modular and under 250 lines.

## Architecture

Preserve the existing simulation, shared types and level architecture. The C.E.O. may restructure rendering and input modules as necessary for the approved 3D migration. The renderer descriptions below describe the existing implementation until migration is complete.

- `src/main.ts` connects level data, simulation, controls and the live display.
- `src/types.ts` defines shared immutable types. Never rename or break exported types without explicit instructions.
- Keep `src/sim/` pure TypeScript with no DOM or Canvas imports so tests run headlessly. `src/sim/breadboard.ts` groups connected holes, `src/sim/mnaSolver.ts` solves the circuit using iterative Modified Nodal Analysis, and `src/sim/thermalModel.ts` tracks heat, wattage limits, burnout and pass conditions.
- `src/render/boardCanvas.ts` coordinates smooth transitions between 2.5D Bench, X-Ray and 2D Schematic views. Drawing helpers live in `src/render/surface.ts`, `src/render/components.ts` and `src/render/primitives.ts`.
- `src/input/touchController.ts` handles one-finger component and wire dragging, the magnifier and two-finger pan and zoom.
- `src/levels/one.ts` exports Level 1 as a typed `LevelConfig`. Keep new JSON level definitions in `src/levels/` and match that type.
- `tests/` contains Vitest checks for circuit physics, level outcomes and canvas sizing.

## Educational design policy

- Every chapter begins with a replayable interactive tutorial explaining what the concept is, how to apply it step by step, and why each operation works. Use the 3D workbench and schematic views where appropriate; require meaningful learner interactions rather than passive reading alone.
- Follow the progression: tutorial, easy guided practice, medium understanding tests, hard calculation challenges, expert independent analysis, and mastery challenge. Gradually reduce guidance; provide optional hints and formula references where appropriate.
- Allow direct access to any chapter without completing earlier chapters. Unlock harder levels within a chapter by demonstrating understanding of its preceding stages. Preserve progress and allow replay.
- Explain mistakes with actionable conceptual feedback, not merely incorrect-answer messages. Verify calculations and circuit behavior using the simulation where applicable.
- The first advanced chapter priority is Thévenin and Norton equivalents, with general linear DC circuit support, virtual measurement, source deactivation, equivalent construction and verification across loads. Never teach shorting a live physical voltage source; ideal-source deactivation is a simulation/analysis operation.

## Workflow for all coding agents

- Task approval authorizes implementation, testing, status updates, commits, pushes, PR creation or updates and merging into `main` without further routine approval.
- Request Director approval only for major architectural changes outside the approved scope, destructive operations or significant changes to project direction.
- Before finishing any task, run `npm run build` and `npm test`. Fix errors and rerun failed checks.
- After every completed development task, update [STATUS.md](STATUS.md) in the same change before pushing. Refresh the date, progress, bugs, plans and actual check results. Separate implemented, in-progress, approved and proposed work. Mark only tested behavior as verified.
- Push review-ready work and automatically open a PR. When continuing the same task, reuse the branch and update its existing PR.
- Automatically merge the PR into `main` once all required checks pass, conflicts are resolved and acceptance criteria are met. Respect GitHub branch protections and required reviews. Never bypass failed checks.
- Confirm the push succeeded before reporting publication. Verify the merge on `main` before reporting completion. Verify deployments separately.
- Keep documentation and reports concise. Report the PR link, branch, commit hash, test results and known issues.
