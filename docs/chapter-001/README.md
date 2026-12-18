# Chapter 001 · Thévenin and Norton

Open **Chapters → Thévenin & Norton** or use `/Circuit-Master/?chapter=001`. The starter LED puzzle is independent. A fresh chapter opens with Thévenin. Each stage unlocks the next. Restart a stage to practice again without losing completed stages.

![The output terminals on the 3D trainer](bench.webp)

Follow the instruction beside or below the circuit. Drag to orbit, pinch to zoom and use the circular arrow to recenter. Tap parts or their labels in either view. The schematic and 3D bench show the same terminals and switch positions. The notebook contains the formulas and explanations from completed steps. Enter calculated values in the displayed units, rounded to two decimal places or better.

The meters, ideal links and gaps are virtual. Never bridge a physical supply with a wire or an ammeter. For physical resistance measurements isolate the power and discharge stored energy safely first.

![Comparing the original and Norton load results](verification.webp)

![Schematic construction in mobile touch emulation](touch.webp)

| Stage | What to demonstrate |
| --- | --- |
| Thévenin | Disconnect the load, measure open voltage, zero the source, measure resistance, build a series model and compare two loads. |
| Norton | Measure short current, zero both kinds of source, build the parallel model, convert in both directions and compare two loads. |
| Easy | Repeat the procedure on a new two-source circuit. |
| Medium | Explain loading, bypassed branches, source deactivation and terminal equivalence. |
| Hard | Calculate the divider parameters and predict load current. |
| Expert | Analyze two voltage sources and construct their Thévenin equivalent. |
| Mastery | Analyze three sources, calculate maximum load power and verify a Norton equivalent. |

## Extending the system

1. Author a typed `Chapter<Scene>` in `src/levels/`. Give it a unique ID and a version. Follow the six difficulty tiers in order. Each step has a prompt, action, mistake feedback, explanation and two scene snapshots. Use the chapter's scene type for its own circuit data. Existing LED levels still use `LevelConfig`.
2. Provide a workbench that draws a snapshot and reports tapped target IDs. Supply an optional result display by returning HTML or an empty string. Chapter text and markup are trusted local content. Do not interpolate learner input into HTML.
3. Register the chapter, workbench and result display in `src/learning/app.ts`. The player provides the selector, notebook, checks, gating and replay. Bump the version if changes to the step order invalidate stored checkpoints. Storage is per browser and origin, with tab storage as a fallback.
4. Add tests that work through the stages, check each target exists in both views and compare numerical answers to independent calculations. Run `npm run build` and `npm test`.

## Circuit conventions

`src/sim/linear.ts` accepts a list of resistor and independent source branches. Use ohms, volts and amperes. Voltage means Va − Vb. Positive current flows from a to b. Each floating island needs its own reference. Voltage between independent floating islands is undefined. Inconsistent or singular ideal-source circuits raise errors.

Measure the unloaded network with `openCircuitVoltage`. The virtual short inserts a zero-volt branch and reads its signed current. A resistance measurement sets independent voltages to zero, removes independent current sources and injects 1 A into the positive terminal. A disconnected port has infinite resistance. Conversion requires finite positive resistance.

`src/sim/equivalents.ts` constructs a voltage source in series or a current source in parallel. The Norton source points from B to A. The load draws positive current from A to B. Verification solves both circuits separately at each load. The display rounds readings after solving. Terminal equivalence does not imply equal internal dissipation.

The chapter uses fixed training sockets. To add a circuit topology, map its branches into both views in `src/levels/equivalents/layout.ts`. The underlying solver also accepts networks outside these fixture layouts.
