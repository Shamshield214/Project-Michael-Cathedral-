# Project Michael · The Cathedral

It just is.

**Iris 05 · Work in progress**

**[Download index.html](https://github.com/Shamshield214/Project-Michael-Cathedral-/raw/refs/heads/main/index.html)** and open the saved file in a browser. If the browser displays the source, use **Save as** and keep the .html extension. GitHub's code preview does not run the page.

This file runs offline on its own. It includes the 04.7 Cathedral, music, art, study labs, archive, Scripture, R13, thermal contact and the upgraded Iris 3D observatory. If you saved an earlier copy that says “Missing assets,” replace it with this file.

## Follow the cloud beyond the old walls

Open **Iris 3D → Charged field**. Leave **Open · no wrap** selected. Particles can keep moving past the original cube. Expand the view, then press **Hide** for the whole screen. **Show** brings back the controls. The camera follows the full cloud until you zoom or pan. Choose **Fit all** to follow it again. **Close up** returns to a fixed scale. Check **past 1×** for particles outside the original cube and **in view** for the number currently visible. A changing camera scale can hide expansion, so check the farthest radius too.

**Can the stir reach that far?** Compare **Without interaction** and **With electric interaction** at the same seed and step. Each button replaces the cloud with 500 particles and runs a second copy with the stir off. Direct stirring stops at twice the reach. The graph measures the velocity difference for particles that stayed outside that distance in both copies at every sampled step. When the line rises, the matched particles in the two runs are moving differently. Use **What stays together?** to investigate whether a group survives.

The regular stir has a Gaussian tail. Open space removes wrapping and still allows imposed fields. The optional pair calculation uses softened, instantaneous electrostatics. The static and Maxwell grid choices switch to periodic space. Switching space or solver restarts the run.

**R16 · Vortices** is a separate fluid calculation inside Iris. Choose the vortex pair, press **Run**, then compare peak rotation, energy and the spectrum. To check the math, select **Shear check** and set disturbance to zero. Compare the error with **Half time step**. The fluid repeats across its boundaries. Try width 2 at 16³ and width 4 at 32³ to keep the same cell spacing. A finite grid cannot resolve arbitrarily small features or demonstrate a mathematical singularity.

## New to a subject?

Open **Labs** and choose any of the 120 studies. You can search by a familiar example such as *cruise control* or *chalk mark*. **Subject 101** opens first. Read the idea and its example, make a prediction, then choose **Show answer** to check your reasoning.

**Apply it** opens the existing guided activity. In the 106 numerical studies, **Try A** and **Try B** compare two readings with one input held fixed. The 14 reading studies ask you to compare interpretations and follow a passage or a related example. **Related** opens another subject. You can also skip ahead with **Jump to 3D** or **Reading map**.

Try **Fluid mechanics → Plasma physics → Magnetohydrodynamics → Iris 3D → Open wake**. For a different path, try **Biblical studies → Hermeneutics → Johannine studies**. Use the lab directory to switch subjects. The research benches and Iris views have collapsible introductions so you can revisit the basics while working.

## Open wake · Pocket lab

Open **Iris 3D → Open wake**. Press **Run** if paused. The camera follows the mass. Gas flows through the moving view. Material that leaves is discarded and fresh gas arrives upstream. The world position can keep increasing or reverse direction. Playback continues while the page is active, without a round timer.

1. **Watch a cloud cross.** Choose Cloud fraction. The original dense layer carries a tracer. Use Send cloud for another pass. Arrival depends on relative motion. Release pull lets the disturbed gas continue without the mass attracting it.
2. **Measure the wake.** Choose Pin A and tap behind the mass. Place B ahead of it. Set Depth to sample a different plane. Read both values, the distance between them and the profile along the connecting line. Use Profile CSV for the interpolated profile and Slice CSV for a whole section.
3. **Test illumination.** In Control choose Remove beam and try Light pulse. Inspect Current magnitude. Repeat at zero opacity. With no energy or momentum exchange, the gas should agree.
4. **Check the method.** Try No pull to compare identical runs. Restore Defaults, then repeat with Wider view, Half step and a finer mesh. Check solver runs a small Alfvén wave at three resolutions and measures error against a linear traveling wave.
5. **Use your own data.** Choose a history measurement and import a time,value CSV in model units. The overlay shows the root mean square error where times overlap. CSV template exports actual simulation samples for a round-trip check. Match the units, probe location and initial conditions before interpreting the error.
6. **Keep the run.** Save session downloads an .iris file with both solver states. Resume file restores them paused. Save History CSV before reset or resume. History holds the most recent 6,000 display updates and starts fresh on resume. The session omits old plot samples, imported observations and cosmetic tracer trails.

Use 8 cells across the stream for speed on a phone. The 24 and 32 settings can be slow on a desktop too. Expand gives the camera more room. Zoom and orbit do not change the calculation. Setup changes restart both runs. The three live interventions preserve elapsed time.

The lab runs locally with a Blood/WebAssembly transport kernel. It solves a finite moving region of ideal magnetized gas interacting with a softened gravitating mass. Light transport uses two directions and one frequency-averaged opacity. This is a numerical experiment in model units. It cannot resolve an event horizon, microscopic plasma processes, gas self-gravity or stellar collapse. Open boundaries can reflect waves. In a seed 214 test, increasing view width by half at the same spacing changed the rear density excess by about 22% at t = 3.5. See RESULTS.md in Source.zip for the measurements.

The earlier periodic run remains accessible under **What the instruments measure** for reproducing prior work.

## Spar with the two guides

Choose **Full exchange** for a continuous 28.8-second sequence. Sentinel unfolds from the orb, counters the swing, intercepts the returning blade and volley, guards the dive and responds to the last pulse. Under **Tune the field**, adjust stored energy, reflection and response delay. Zero storage or reflection shuts off the final counterpulse. Choose any single move to return to individual practice.


Choose **3D duel** beneath Shamshield and Sentinel on the Cathedral home page or inside the Forge. **Expand VS** keeps the original illustrated view. The roaming guide still uses its orb.

- **Ascend** gathers energy and unfolds Sentinel’s armor.
- **Scythe** sweeps across a braced shield. **Overhead** raises the guard.
- **Crescent** deflects the green arc. **Pulse** sends a wave across the shield.
- **Volley** launches three copies of the blade. Look for Sentinel to change the angle of the guard at 1.91, 2.38 and 2.85 seconds.

For a close look at the scythe, pause **Scythe** and scrub to the start. Look for the green blade curling back toward the split socket and the loose blue ties below the grip. Move to 2.44 seconds to see the shield catch the swing.

Drag or use arrow keys on the scene to orbit. Pause, scrub, or use quarter speed to study a pose. **Cycle** advances through all six moves. With reduced motion enabled, choosing a move holds a pose until you press Play.

**Banter** switches the text exchange on or off. Scrub backward to reread a line. Replay the same move to get a different exchange, or try maxing out attack power. There is no speech audio.

Open **Tune the field** to hold a pose at **Charge**, **Impact** or **Ripple**. Dragging a slider pauses on a relevant frame. Choose **Play** to continue.

| Control | What to watch |
| --- | --- |
| Charge time | A shorter time makes the glow build faster. |
| Attack power | Turn it up for more sparks and stronger recoil. |
| Guard radius | Watch the edges of the shield field expand or contract. |
| Ripple speed | Look for the moving band of light after a strike. |

The stage uses the same exponential transfer kernel as valve timing and the wave lab’s periodic one-dimensional integrator. The shield maps the resulting samples to rings. The poses and impacts are choreographed, and cyan marks recovery in the animation. The duel does not score evidence or modify a running experiment.

The WebGL figures wear textures from the original Cathedral artwork. Devices without WebGL get a simpler untextured 3D view. The motion uses the humanoid rig and nine Quaternius clips from [Bloodlathe](https://github.com/Sstobo/bloodlathe). All data is embedded.

## Watch a strand break up

Open **Iris 3D → Charged field**. Use the default open space or select a periodic size to repeat an earlier run. Pin the stirrer, let the cloud wind up, then find **What stays together?** Set **Wind** to zero to release what you see now. Choose the rest and restart times and press **Run cycle**. Turn off the links and rotate the view to check whether bright spots overlap only from one angle.

- **Largest group** counts particles in the biggest connected group of at least three. One thin chain can connect two knots. Only a periodic run can join particles across opposite faces.
- **Original links** follows the same nearest neighbors chosen at release. A group can keep its size while its members change. Repeat at several contact distances.
- **Velocity alignment** measures how similarly partners move. The amber comparison shuffles partners within charge classes. Common forcing and local density can still matter.
- **Cycle CSV** samples every 0.2 model time units. **Lifetimes CSV** records when half or fewer of the original links remain during rest. A blank means that crossing was never observed. Export before starting a new trial.

Changing box size or field model restarts the run. Larger periodic boxes also enlarge the grid cells. Releasing the drive leaves the other fields active unless you enable the cutoff for imposed fields. Live feedback can still act. The simulation uses normalized units. Check energy residuals, resolution and step size before interpreting a run. Seed 214 is an example. No outcome is required.

## Reading the graphs

In a numerical study lab the first slider moves the gold point. The second recalculates the curve. Watch the selected slice on the 3D surface. In Iris, press **Step** or run the simulation to advance a time plot. Constant quantities can stay flat.

## Rebuild and test

[Source.zip](Source.zip) includes the editable 04.7 template, upgrades, Blood source, compiled kernel, build tools and test reports. Extract into a folder named **build** next to index.html. Run the following from that folder with Python 3.12. The tests also use Node 24, Python Playwright and Chromium.

```sh
python build.py
node relaxation_test.cjs
node tool_test.cjs
node flow_test.cjs
node endurance.cjs
bash checks.sh /path/to/chromium
```

The default build writes check.html and leaves the published file untouched. See the source README for the optional full rebuild from the original 04.7 and for publishing edits. The data decoder is [fzstd 0.1.1](https://github.com/101arrowz/fzstd) under the MIT license.
