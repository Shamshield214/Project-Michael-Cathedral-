# Project Michael · The Cathedral

It just is.

**Iris 05 · Work in progress**

**[Download index.html](https://github.com/Shamshield214/Project-Michael-Cathedral-/raw/refs/heads/main/index.html)** and open the saved file in a browser. If the browser displays the source, use **Save as** and keep the .html extension. GitHub's code preview does not run the page.

This file runs offline on its own. It includes the 04.7 Cathedral, music, art, study labs, archive, Scripture, R13, thermal contact and the upgraded Iris 3D observatory. If you saved an earlier copy that says “Missing assets,” replace it with this file.

## Run a moving wake

Open **Iris 3D → Moving wake**. Press **Run** if paused. Drag the cube to orbit. Choose **Difference** to subtract the gold control from the cyan run cell by cell. Use **Step** to watch individual updates and **Save CSV** for both histories and settings. The cube is periodic for gas and gravity. **Continue** can bring the object through a previous wake.

1. Leave the control on **Remove object pull**. Compare wake density, compression and vorticity. The marker follows the main object in both views.
2. Choose **No pull** and run again. Both runs should coincide. Return to **Defaults** for another pass.
3. Select **Remove incoming light**. Compare current magnitude at ordinary opacity and at zero opacity. This compares gas response to illumination while both runs can emit light.
4. Change the seed and repeat on a finer grid. The seed changes the initial velocity variation. When that variation is zero, the seed has no effect.

The two runs share the same time steps. The model couples a softened moving mass to a magnetized gas. The field changes as gas moves. A simplified pair of light streams carries energy and momentum along one axis. Gas self-gravity is optional and starts off. The diagnostic measures magnetic curl in model units. This experiment cannot resolve a black hole, an accretion horizon, star formation, or microscopic emission physics.

In the seed 214 example the gas behind the mass was denser than the control on three grids. The size of the excess and the rotation reading depend strongly on resolution. See RESULTS.md inside Source.zip for the measurements and numerical limits.

## Start with one change

Open a study in **Labs** and expand **First lesson**. Use **Try A** and **Try B** to change one input and compare the same point on both curves. The 14 reading studies guide you through alternative interpretations and the evidence that could distinguish them.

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

Open **Iris 3D → Charged field**. Choose a box size before starting. Pin the stirrer, let the cloud wind up, then find **What stays together?** Set **Wind** to zero to release what you see now. Choose the rest and restart times and press **Run cycle**. Turn off the links and rotate the view to check whether bright spots overlap only from one angle.

- **Largest group** counts particles in the biggest connected group of at least three. One thin chain can connect two knots, even across opposite faces of the periodic box.
- **Original links** follows the same nearest neighbors chosen at release. A group can keep its size while its members change. Repeat at several contact distances.
- **Velocity alignment** measures how similarly partners move. The amber comparison shuffles partners within charge classes. Common forcing and local density can still matter.
- **Cycle CSV** samples every 0.2 model time units. **Lifetimes CSV** records when half or fewer of the original links remain during rest. A blank means that crossing was never observed. Export before starting a new trial.

Changing box size or field model restarts the run. A larger box also enlarges the grid cells. Releasing the drive leaves the other fields active unless you enable the cutoff for imposed fields. Live feedback can still act. The simulation uses normalized units. Check energy residuals, resolution and step size before interpreting a run. Seed 214 is an example. No outcome is required.

## Reading the graphs

In a numerical study lab the first slider moves the gold point. The second recalculates the curve. Watch the selected slice on the 3D surface. In Iris, press **Step** or run the simulation to advance a time plot. Constant quantities can stay flat.

## Rebuild and test

[Source.zip](Source.zip) includes the editable 04.7 template, upgrades, Blood source, compiled kernel, build tools and test reports. Extract into a folder named **build** next to index.html. Run the following from that folder with Python 3.12. The tests also use Node 24, Python Playwright and Chromium.

```sh
python build.py
node relaxation_test.cjs
node wake_test.cjs
bash checks.sh /path/to/chromium
```

The default build writes check.html and leaves the published file untouched. See the source README for the optional full rebuild from the original 04.7 and for publishing edits. The data decoder is [fzstd 0.1.1](https://github.com/101arrowz/fzstd) under the MIT license.
