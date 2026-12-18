# Circuit Master · Shared 3D workbench

Run `npm ci` and `npm run dev`, then open the local URL printed by Vite. Level 1 opens directly. Use **Chapters → Thévenin & Norton** to enter Chapter 001.

## Visual comparison

Captured in Chromium with software WebGL2 at 1280 × 768. The [approved prototype](../../prototype/Circuit_Master_3D_Prototype.html) loaded its pinned Three.js 0.170.0 module from a local copy. The production captures use the Vite build and bundled Three.js.

| Approved prototype | Level 1 |
| --- | --- |
| ![Reference scene](reference.webp) | ![Starter circuit](bench.webp) |
| **Thévenin tutorial** | **Norton verification** |
| ![Thévenin circuit](../chapter-001/bench.webp) | ![Norton circuit](../chapter-001/verification.webp) |

Level 1 has 12 electrically active columns. Both supply wires land on the top rails and the lower red stripe follows the positive row in the simulation. Drag a jumper end to break or restore the circuit. Chapter 001 uses 30 columns with fixed training connections, labeled terminals, source modules and virtual meters. Its tighter camera framing leaves room for instructions.

## Controls

Drag empty space to orbit. Pinch to zoom, move two fingers to pan while zoomed or use the wheel and zoom buttons. The circular arrow centers the camera. In Level 1, drag a component or jumper end to reconnect it. Tap the battery or use the power button. In Chapter 001, tap a part or its label in either view to answer a prompt.

| Powered at 390 Ω | Orbit and zoom |
| --- | --- |
| ![Level complete](powered.webp) | ![Rotated bench](orbit.webp) |
| **X-Ray** | **Schematic** |
| ![Connected strips](xray.webp) | ![Virtual voltages](schematic.webp) |
| **Touch emulation** | **Pinch zoom** |
| ![Portrait](mobile.webp) | ![Zoom](zoom.webp) |

## Rendering and device limits

[The shared bench](../../src/render/bench.ts) provides the perspective camera, lighting, shadows, battery, table, cutting mat and instanced sockets. [Models](../../src/render/models.ts) supplies component geometry and materials. Camera motion temporarily lowers the pixel budget. Static frames reuse cached shadows and only redraw WebGL on changes.

Canvas handles the starter schematic, effects and compatibility fallback. The chapter uses its interactive SVG schematic when WebGL2 is unavailable. Touch emulation checks input and layout. Frame rate, thermal behavior and touch precision on budget Android hardware still need testing.
