# Level 1 on the Xiaomi Pad 7

[Open Web with Target 144](https://mylixxy.github.io/Circuit-Master/?perf=144) · [Web at 60](https://mylixxy.github.io/Circuit-Master/?perf=60) · [Web default](https://mylixxy.github.io/Circuit-Master/) · [Android evaluation 0.2](https://raw.githubusercontent.com/MyLixxy/Circuit-Master/godot-apk-0.2/CircuitMaster-0.2-arm64.apk)

Use the same Pad 7 (Snapdragon 7+ Gen 3, Adreno 732, 8 GB, 3200 × 2136, up to 144 Hz) for all runs. This compares two implementations of the same task. The art, pixel budgets, effects and amount of work per frame differ. These measurements alone cannot establish an engine advantage.

APK SHA-256 `987051f8be9cf9381ebea65e5bdb9f64f47c6400c7fccacf66a192573b93e0d7` · [Godot source](https://github.com/MyLixxy/Circuit-Master/tree/caecd8096704f108bb23aacc8f4fc237b4bb3f26/prototype/godot)

## Before measuring

1. In Chrome open the Web test and confirm the meter says **3D**. A **2D** fallback or Schematic run belongs in a separate group. Install **CircuitMaster-0.2-arm64.apk** from the linked evaluation, then open **Circuit Master Lab**. It uses an evaluation key. Allow installation from the download source only as needed and revoke that permission afterwards. If signatures conflict, remove the older Lab build only if losing its local data is acceptable.
2. Record HyperOS, Android and Chrome versions. Select the highest available refresh rate in Display settings. If HyperOS offers per-app refresh settings, allow Chrome and Circuit Master Lab equally. Disable battery saver. Keep brightness, gaming mode, orientation (landscape), window size and browser zoom fixed. Use one app at a time, unplugged, with similar starting charge and temperature. Close background workloads. Avoid screen recording.
3. Check the active display mode separately with Android’s **Show refresh rate** option if available. Record any switching. Use the same setting throughout. A 144 Hz panel can still run an app at 60 Hz. Android 15 can default games to 60 Hz. The APK requests a higher rate on supported Android 11+ surfaces. “Requested” means the call completed, “no hint” means the request was unavailable or failed. Chrome controls animation callbacks. Neither app overrides system policy, V-Sync or thermal limits.
4. Tap **FPS** to show or hide measurements. Web **Auto** follows the browser. The dropdown also offers 60 and 144. In Lab, tap the three bars for **Eco** (mobile default, 75% per axis, no MSAA or sun shadows, 30 FPS) or **High** (100%, 4× MSAA, shadows, 60 FPS). Tap **Target** to switch between that mode’s cap and 144 without changing graphics. Start with Web 60 and High 60. Repeat with both targeting 144. Run Eco 30 and Eco 144 separately to check the cost of extra pixels and effects.
5. Warm up each configuration for 60 seconds, including orbit, wire movement and powered current. Allow the tablet to cool back to a similar baseline between runs. Alternate Web and Lab order across at least three runs per configuration. Keep the overlay on in both. Note any thermal warnings, charge loss or falling FPS during repeat runs.

## Four 15-second samples per run

Before **each** sample reset the circuit, center the camera (Web ⟳, Lab crosshair), select Bench on Web, turn off the Lab pulse trace and wait three seconds. Start unpowered at 2.2 kΩ with red on 3 and blue on 9. Apply the row’s setup. Tap **15 s** and continue until **Held**. Copy the results before tapping **Live**. Repeat interrupted samples, including any resize, app switch or target change.

| Phase | Action |
| --- | --- |
| Idle | Leave power off. Keep hands clear. |
| Camera | Drag empty mat horizontally back and forth over about one fifth of the screen width. Take one second per sweep, reversing without lifting. Keep zoom fixed. |
| Circuit | With power off, drag the red jumper’s board end from 3 to 4 and back (Web A3 ↔ A4). Release once per second, using the loupe or numbered markers. Count missed drops. Reset before powering. |
| Powered | Set 390 Ω and power on. Check victory, 17.5 mA and 0.119 W. Enable the pulse icon in Lab to match the moving Web current. Wait three seconds for initial animations to settle, then measure hands off. |

Optional fault check outside the timed set — while powered select 100 Ω, observe flash, smoke and damage, then reset. Do this only in the simulator.

## Reading the results

- Both panels update about once a second. The held result uses the entire sample, from the first frame through the first interval reaching 15 seconds. FPS is interval count divided by elapsed seconds. Times in milliseconds are mean, nearest-rank p95 and worst. A steady 144 FPS needs about **6.94 ms** per frame, 60 needs **16.67 ms** and 30 needs **33.33 ms**.
- Web measures completed workbench loop intervals. **Redraws/s** counts ticks that updated at least one game layer. **Scene draws/s** counts base renders only. A cached idle bench can have zero redraws while the loop runs at display speed. Current can animate entirely in the FX canvas. The 3D pixel range reflects actual canvas buffers, including the lower camera-motion budget. FX uses its own buffer.
- Lab measures elapsed time between Godot post-draw callbacks. It renders continuously. Output is the viewport size. The estimated 3D size uses the configured scale. Reported Hz is the engine’s display reading when available.
- These are app intervals. GPU execution time, compositor presentation and physical refresh can all differ. Compare camera motion and visible stutter alongside the timings. Report the median of each phase over repeated runs and keep individual outliers.

| Build / quality / target | Run / order | Phase | Display Hz | 3D pixels / FX or output | FPS | Avg / p95 / max ms | Web redraws / scene draws per s | Misses, heat, battery, stutter |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| | | | | | | | | |
