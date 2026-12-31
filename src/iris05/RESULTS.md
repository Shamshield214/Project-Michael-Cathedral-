# Relaxation experiment and audit

Extract the source archive in its own directory. Save Michael_Iris_05_Relaxation.html beside build.py and run python restore.py, python build.py and python split.py there. Alternatively supply the original 04.7 HTML as the first argument to build.py. The original goes at ../rev/Michael_Iris_04_7.html for Node tests. Use Node 24 and Python Playwright with Chromium. Run node relaxation_test.cjs or node long_cycle.cjs. For browser checks run bash checks.sh cycle_browser strand_browser browser test6 test47 system6 plots or pass your Chromium path in place of /tmp/chromium in checks.sh. Run python packaged.py /path/to/chromium to check the folder build and verify the standalone download.

## Seed 214 example

This is a new simulation approximating the visible settings. No original saved state or intervention history was available. The original box uses 3,600 particles and imposed fields with E 0.53 and B 5.274. Stir strength is 0.01 and reach is 0.38 from step zero. See long_cycle.json for exact settings. Release at step 46,005 with contact distance 0.03. The imposed fields stay on for 15 time units of rest. Drive returns for another 15. Sampling precedes switching the drive at the two phase boundaries.

| Time from release | Groups | Largest | Original links in range | Shuffled in range |
|---|---:|---:|---:|---:|
| 0 | 41 | 1,203 | 100% | 14.51% |
| 1 | 41 | 1,193 | 97.19% | 12.93% |
| 5 | 55 | 1,170 | 85.61% | 10.69% |
| 10 | 127 | 1,038 | 64.27% | 8.66% |
| 15 | 127 | 1,133 | 43.49% | 1.22% |
| 30 | 143 | 600 | 20.06% | 0.36% |

The count rose while original contacts declined. The largest connected group did not immediately disappear. It exceeded the 90% threshold at restart, so the recovery metric correctly says no qualifying drop at restart. A long chain across a periodic boundary can keep a component connected even when its shape changes. This run does not establish size-ordered decay. Initial proximity and similar velocities can produce higher retention than random identities. A matched control and additional independent seeds would be needed to test a memory claim.

## Checks

- On the final HTML, plots.py compared displayed values to formula outputs and checked both canvas images for changes across three settings of each slider. 636 probes across 106 numerical labs passed. This checks that graphs respond, not that every equation is scientifically validated.
- Offline browser tests at 1320, 390 and 320 pixels exercised release, cutoff, restart, measurement and particle replay, seed controls, CSV, strand tracking, gas and stellar views. Mobile sizes used Chromium emulation. The strand suite was rerun with a longer page startup timeout after a six-second timeout under load.
- Full site regression, thermal contact and system suites passed on the earlier release candidate before final viewer-only changes to pause refresh, cycle metadata and restoring fields on reset. See regression.json, test47.log and newchecks.json for that revision. 113 declared actions were exercised. This count excludes handlers attached directly to elements.
- Node checks cover seam-crossing, field constraints, a scripted synthetic split and reunion, and identical trajectories with and without observation in six 500-particle tests. The synthetic data is limited to unit tests.
- The field grid uses normalized units. The self-consistent field option is experimental. Charge continuity alone cannot guarantee energy accuracy. Monitor energy residual and repeat with shorter steps. Long-term behavior depends on prescribed forcing, boundary wrapping, contact distance and grid resolution.
