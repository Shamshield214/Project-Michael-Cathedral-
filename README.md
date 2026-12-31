# Project-Michael-Cathedral-
It just is. 

## The Cathedral — current integrated build (Iris 05 WIP)

[Download the project ZIP](https://github.com/Shamshield214/Project-Michael-Cathedral-/archive/refs/heads/main.zip) and extract it. Open **index.html** in a current browser. Keep the iris05 folder beside it. To save a single portable HTML, open **Offline.html** from the extracted folder and choose **Save standalone HTML**. No installation or server is needed. This is the single current Cathedral, including the existing archive, Scripture, studies, thermal contact, R13 and the 3D observatory with relaxation measurements. Older versioned files are historical build inputs, not alternative current releases. Future upgrades belong in this same application.

### Iris observatory — what stays together?

Open **Iris 3D → Charged field**. Select a box size and field model before starting. Changing either restarts the simulation. Let a formation develop, then scroll to **What stays together?**. Set Wind to 0 to release what is already on screen. Otherwise the drive runs for the chosen wind time first. Press **Run cycle**. The drive shuts off, the cloud evolves freely under the remaining fields, then the drive returns. The phase lengths use model time.

- **Largest group** tracks size regardless of membership. A group has at least three particles linked through the selected distance, including across periodic faces. A chain of points can connect two knots. Repeat at different distances.
- **Original links** tracks whether the same neighbors are still close. Each group member gets one nearest partner at release. Groups are identified by a representative particle ID. Lifetimes CSV records the first sample when no more than half of the original links remain close during rest. Blank times mean the crossing was not observed.
- **Velocity alignment** tracks directions even after separation. Amber shows a repeatable charge-matched shuffle. This baseline does not control for density or common forcing.
- **Cycle CSV** samples every 0.2 time units. Export both tables before changing settings or starting another test. Save run preserves the physical interventions for playback. The cycle report and tag selections are separate.
- The optional cutoff removes imposed E and B during rest. Live feedback, if selected, remains active. Editing the physics interrupts the schedule.

**Graph guide.** In a study lab the first slider selects the gold point. The second changes the curve. A 3D response surface can keep its shape while the selected cross section moves. In Iris, time graphs need elapsed simulation time. A constant quantity can legitimately stay flat. Links and trails are drawing aids.

### Scope

This is a normalized particle experiment with a prescribed drive. Live Maxwell is experimental. Check field resolution, time step and energy residual before interpreting results. The largest box has 64 times the volume at fixed particle count and grid dimensions. Cluster breakup, persistence and recovery are open outcomes.

### Development

The charged viewer runs JavaScript with the existing Blood/WebAssembly kernels. Python rebuilds the package. The GitHub folder copy uses 16 asset scripts for the same offline content. The study archive and earlier labs are embedded. No network is required to run the local build.

The source archive includes rebuild tools and numerical and browser checks. For a repository rebuild, run these commands from the repository root with Python 3, Node 24 and Python Playwright installed. Pass a local Chromium executable to browser tests.

```sh
mkdir -p src/rev
cp Michael_Iris_04_7.html src/rev/
cd src/iris05
python build.py
python split.py
node relaxation_test.cjs
python cycle_browser.py /path/to/chromium
python packaged.py /path/to/chromium
```

[Source and checks](Iris_05_Relaxation_Source.zip) · [Experiment results](src/iris05/RESULTS.md)
