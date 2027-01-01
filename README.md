# Project Michael · The Cathedral

It just is.

**Iris 05 · Work in progress**

[Download the Cathedral](https://github.com/Shamshield214/Project-Michael-Cathedral-/archive/refs/heads/main.zip). Extract the ZIP and open **index.html** with the **assets** folder beside it. The entire site runs locally in a modern browser.

**Want one file to keep or share?** Choose **Save standalone HTML** on the Cathedral home page or in the footer. That copy includes the music, artwork, study labs, Scripture, research archive and all of Iris. It opens offline on its own.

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

[Source.zip](Source.zip) contains the source, rebuild tools, tests and results. Extract it into a folder named **build** beside **index.html**. Python 3 restores the embedded base locally and rebuilds the site. No separate historical download is needed. The browser uses JavaScript and embedded WebAssembly compiled from Blood.

Run from the extracted build folder. The last two checks use Node 24 and Python Playwright with a Chromium executable.

```sh
python assemble.py
python restore.py
python build.py
python split.py
node relaxation_test.cjs
bash checks.sh /path/to/chromium
```

[Earlier builds and audits](https://github.com/Shamshield214/Project-Michael-Cathedral-/tree/8d8223fb4718285d0386ed608642dada72410ef3e888326ffe2df328cf21de0f) remain in Git history.
