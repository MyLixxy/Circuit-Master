# Circuit Master · Level 1

These are game screenshots from the Vite production build in Chromium 156. Desktop captures use 1366 × 768 at device pixel ratio 1. Phone layouts use touch emulation at device pixel ratio 2. The gallery stays outside the game bundle.

## Bench

![Unpowered 9 V circuit with a 2200 Ω resistor](bench.webp)

## Powered

![Level complete at 17.50 mA with the 390 Ω resistor](powered.webp)

## X-Ray

![Copper rails and isolated five-hole strips](xray.webp)

## Schematic

![Live circuit diagram and voltage drops](schematic.webp)

## Burnout

![LED failure after switching to 100 Ω](burnout.webp)

## Phone layouts

| Portrait · 390 × 844 | Moving a jumper |
| --- | --- |
| ![Powered phone layout](mobile.webp) | ![Touch loupe and open circuit](loupe.webp) |

![Landscape phone layout at 844 × 390](landscape.webp)

## Timing sample

After the victory animation, the browser recorded 241 intervals between animation callbacks over approximately four seconds per viewport. The desktop average was 60.1 Hz with a 95th percentile interval of 18.7 ms. Portrait averaged 60.0 Hz with a 95th percentile of 17.1 ms. These headless measurements cover steady powered play only. They do not measure GPU presentation or physical Android performance.
