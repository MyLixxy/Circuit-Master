# Circuit Master · Level 1 in Godot

An independent, offline experiment in a 3D electronics workshop. Can you get a red LED bright enough without destroying it?

![The powered bench and live meters](screenshots/lit.png)

## Start playing

**Windows x64** — Extract the entire Windows ZIP. Open **CircuitMaster.exe**. This is an unsigned evaluation build.

**Linux x64** — Extract the Linux ZIP. In that folder open a terminal and run `chmod +x CircuitMaster.x86_64` followed by `./CircuitMaster.x86_64`. A graphical desktop with OpenGL 3.3 support is required.

**Android** — [Download Circuit Master Lab 0.2](https://raw.githubusercontent.com/MyLixxy/Circuit-Master/godot-apk-0.2/CircuitMaster-0.2-arm64.apk) · [Web comparison](https://mylixxy.github.io/Circuit-Master/?perf=144) · [Matched Level 1 procedure](https://github.com/MyLixxy/Circuit-Master/blob/main/docs/3d/benchmark.md)

APK SHA-256 `987051f8be9cf9381ebea65e5bdb9f64f47c6400c7fccacf66a192573b93e0d7`

The evaluation APK targets 64-bit ARM phones running Android 7 or later with OpenGL ES 3. Use a test device that allows installing a debug-signed APK. Open the downloaded file, choose **Install**, then **Open**. Play in landscape. No internet permission is requested. If an older evaluation uses a different key, uninstall only that test app first if you accept losing its local data. Turn off permission to install unknown apps for the download source afterwards.

Tap **FPS** for measured post-draw frame intervals, reported display Hz, output pixels and estimated 3D pixels. Tap **15 s** to hold a sample, then **Live** to resume. The bars toggle Eco (mobile default, 75% scale, 30 FPS) and High (100%, shadows, 4× MSAA, 60 FPS). **Target** switches either to a 144 FPS ceiling and back without changing graphics. Android 11+ may accept a Surface frame rate hint. “Requested” only confirms the API call. “No hint” leaves refresh selection to Android. The OS, battery policy, thermals and V-Sync can still limit delivery.

**From source** — Download [Godot 4.7.2 Standard](https://godotengine.org/download/archive/4.7.2-stable/) for your computer and extract it. Download the experimental branch or the project ZIP and extract that too. Open Godot, click **Import**, choose this folder’s **project.godot**, and click **Import & Edit**. Wait for the icon to import, then press **F5**. The scene builds the workshop when you run it. No Node.js, browser, .NET, add-ons or export templates are needed to play in Godot.

## Try a two-minute experiment

1. Open **?** and select **Guided run** for a walkthrough, or use **Power on** with the starting 2.2 kΩ resistor. The LED is dim. Read its current and compare it with the 15–20 mA target.
2. Choose a lower resistance. The goal is to stay below the resistor’s 0.25 W rating and keep both parts intact. A damaged circuit holds the peak readings. **Reset** installs fresh parts and restores the initial connections.
3. Tap the pulse icon to see the metal strips and moving current. Flip the LED. Reverse bias blocks almost all current. Flip it back and the path lights up again.
4. Drag either black plug to a numbered strip. Each strip joins holes A–E vertically. Tap a plug to unplug it and drag it back to reconnect. Only the supply leads move. R1 spans 3–7 and the diode spans 7–9. The outer colored lines are printed polarity guides.

Turn off real hardware before rewiring. The ideal 9 V supply, immediate damage thresholds and protected short circuit are teaching simplifications.

| Action | Mouse or touch | Keyboard |
| --- | --- | --- |
| Orbit and zoom | Drag empty space, scroll, pinch or use + / − | C centers the view |
| Change resistance | Select a card or tap the resistor | 1 / 2 / 3 |
| Toggle power | Rocker or power button | Space |
| Reverse polarity | LED or Flip LED | F |
| Show the current path | Pulse icon | T |
| Start over | Circular arrow | R |
| Sound and help | Speaker and question mark | M / H |
| High or Eco quality | Three bars | |

**Solution** — Red to 3, blue to 9, positive LED leg on 7, 390 Ω. With a 2 V diode knee and 10 Ω dynamic resistance, (9 − 2) / (390 + 10) gives 17.5 mA. The resistor dissipates 0.119 W. The 100 Ω choice reaches 63.6 mA and damages both parts.

[Comparison and validation](EVALUATION.md) · [Current trace](screenshots/trace.png) · [Close-up](screenshots/detail.png) · [Burnout](screenshots/fault.png)

## Reproduce the checks

With the Godot executable on your PATH, run these commands in this folder. The rendering commands need a graphical display. Screenshots go to Godot’s per-user application data folder, printed by the test.

```sh
godot --headless --import
godot --headless --script tests/circuit_test.gd
godot --headless --script tests/workshop_test.gd
godot --resolution 1600x1000 --script tests/workshop_test.gd -- --capture
godot --resolution 1280x800 --script tests/render_sample.gd
```

For exports, install matching templates in **Editor → Manage Export Templates** and create a **build** folder. Use **Project → Export** and select Linux, Windows or Android. For Android configure the [Android SDK and Java paths](https://docs.godotengine.org/en/stable/tutorials/export/exporting_for_android.html) and use a local debug keystore. Keep signing keys outside the project. Include the [engine and third-party notices](https://docs.godotengine.org/en/stable/about/complying_with_licenses.html) when distributing builds.


The 0.2 APK uses the 4.7.2 Android release template and a local evaluation key. For a comparable export copy Godot’s matching LICENSE.txt and COPYRIGHT.txt into build/, set GODOT_ANDROID_KEYSTORE_RELEASE_PATH, GODOT_ANDROID_KEYSTORE_RELEASE_USER and GODOT_ANDROID_KEYSTORE_RELEASE_PASSWORD outside the repo, and run `godot --headless --export-release Android build/CircuitMaster-0.2-arm64.apk`. Check with `apksigner verify --verbose`, `zipalign -c -P 16 4` and `aapt dump badging` on the file.
