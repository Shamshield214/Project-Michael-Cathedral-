# Michael Iris 04.7 · Thermal contact

**Can a system lose information about its starting state without losing mean energy?** Yes, under the specified contact law. Open **Labs → Thermal contact → Equal bath**, select **Retention** and press **Play**. Watch the mean energy and heat alongside the retained bits. Repeat with **Isolated**.

This release adds a separate experiment to the existing R13 work. The 04.6 archive contained a laser example about inversion. It did not include a dedicated negative-temperature experiment. The 120 study cards remain intact.

## What the controls show

These values come from the five-level model after 240 ticks. Heat is positive when the named bath gains energy. A tick is a model interval. All energies use the spacing ε.

| Preparation | Initial U/ε | Final U/ε | Heat into A / ε | Heat into B / ε | Retention in bits, start → finish |
| --- | ---: | ---: | ---: | ---: | ---: |
| Inverted | 3.581412 | 0.399786 | 3.181626 | 0 | 1.23813 → 0.000197 |
| Uniform | 2.000000 | 0.395866 | 1.604134 | 0 | 2.32193 → 0.000180 |
| Equal bath | 0.548058 | 0.548058 | ≈ 0 | 0 | 1.44266 → 0.0000173 |
| Isolated | 3.581412 | 3.581412 | 0 | 0 | 1.23813 → 1.23813 |
| Two baths | 3.277321 | 0.656253 | 4.184694 | −1.563626 | 1.66815 → 0.0000000401 |

The equal-bath result follows from the assumed random transitions. The ensemble keeps its equilibrium distribution while individual states turn over. The isolated control assumes no internal transitions. In the two-bath case, the hotter reservoir B supplies heat even as the ladder releases some of its initial energy. The ledger keeps both contributions visible.

## What counts as negative temperature

The [2013 optical-lattice experiment](https://doi.org/10.1126/science.1232558) produced a negative-temperature motional state in an ultracold gas. The lab uses a bounded ladder as a teaching model. All five energies are nonnegative. The upper bound lets a thermal distribution favor high energies. The slider sets inverse temperature so the uniform limit can be crossed without dividing by zero.

With Eᵢ = iε for i = 0…4, b = ε/(kBT) and pᵢ = exp(−bi)/Z, successive equilibrium populations have ratio exp(−b). The entropy S/kB = −Σpᵢ ln pᵢ = ln Z + bU/ε gives ∂S/∂U = 1/T for a fixed spectrum along this family. That derivative does not assign a temperature to every transient distribution. After contact, the display describes population ordering. An isolated high bar or a highly degenerate group would be insufficient evidence for negative temperature.

### Heat, stability and information

Each port j redraws a level from a positive-temperature Gibbs population πⱼ at rate γⱼ. The transition rate from level i to k is γⱼπⱼ(k), with forward/reverse ratio exp[−(k−i)/θⱼ] and θⱼ = kBTⱼ/ε. This choice enforces local detailed balance at each port. Many other contact laws are possible. These rates were chosen for an interactive demonstration.

For a tick with g = γA + γB > 0 the target p* is the rate-weighted average of the two bath populations. The exact update is p′ = p* + (p − p*) exp(−g). At zero rate the distribution is unchanged. With fixed contacts the total variation distance to the target falls as exp(−gt). A moving target can change that trend. Stability here measures relaxation of a probability distribution.

Let u = U/ε and uⱼ be the bath redraw’s mean level. The integral of u over one tick is u* + (u − u*)(1 − exp(−g))/g. Each port receives qⱼ = γⱼ(∫u dt − uⱼ). The audit checks Δu + Σqⱼ = 0, normalization, and the nondecrease of ΔS/kB + Σqⱼ/θⱼ, summing with the correct temperature for every interval. No external work occurs during a step.

To measure retention, the solver propagates five conditional distributions, one for each starting level. Their joint distribution with the starting population gives mutual information I(starting level, current level), in bits. This statistic and R13’s success rate after a controller reset answer different questions.

### R13 connection and limits

Run a pair under **Labs → R13 bench** and select **Thermal contact**. The chosen policy supplies the west and east readings h/m. Each reading is mapped to θ for one interval. This dimensionless mapping is an explicit modeling choice. The replay is one-way. It leaves the recorded tanks, controller, random draws and scores unchanged. It cannot establish that inversion improves controller memory. Back to R13 restores the completed pair and its tick. The original R13 kernel and original CSV match the prior release byte for byte.

The model excludes the energy cost of creating the inversion and maintaining externally prescribed baths. It contains no engine cycle, mechanical pressure, attractive interaction or expansion dynamics. It supports no conclusion about dark energy. The [Max Planck overview](https://www.mpg.de/research/negative-absolute-temperature) discusses the physical experiment and its wider context.

## Numerical and browser audit

| Check | Outcome |
| --- | --- |
| Thermal ladder | 121 equilibrium slope checks. Largest absolute discrepancy in d(S/kB)/d(U/ε) versus b was 1.41 × 10⁻⁹ or less. |
| Independent integration | The 25 joint probabilities and both heat fluxes were integrated separately using fourth-order Runge–Kutta with 40 substeps per tick for 80 ticks. Largest error in the five probabilities, two cumulative heats and retained information was 7.81 × 10⁻¹³ or less. |
| Stress and controls | 120 thermal cases, 57,600 intervals. Maximum energy residual 1.52 × 10⁻¹³ ε and population sum error 2.98 × 10⁻¹⁴. Entropy decreases and information increases were below 4 × 10⁻¹⁵ in their respective units. |
| Study equations | Python compared all 3,383,493 selectable input pairs for the 106 numerical cards against separately written formulas. Largest absolute error divided by max(1, absolute reference) was 2.84 × 10⁻¹⁴ or less. All results were finite. |
| Iris | 39 built-in checks passed. Additional checks compared full and half steps at equal simulated time on 8³, 16³ and 32³ grids for sound, Alfvén waves and the coupled pair. |
| Fluid and valve tests | 16 fluid cases ran 2,955 steps. Maximum reported mass error was 5.25 × 10⁻¹⁴ or less. The valve audit covered 864 timing cases. |
| R13 | Checked stored reference hashes, matched selected policy rows, reconstructed reset counts and accuracy from traces, exercised eight resolutions, cancellation and worker fallback. The full 651-case benchmark was not regenerated. |
| Offline interface | 113 tracked actions passed. All 120 study routes were exercised. The new lab passed playback, control, graph, CSV, search and navigation checks at widths of 1,320, 390 and 320 pixels. Each replay checked 240 tank intervals and restored tick 77. |
| Archive | Scanned 487 views across 226 documents. No detected program blocks or page-width overflows. Seven pattern hits in historical technical prose and paths remain listed in the scan. The archive is preserved as a historical record. |

### How much error remains in Iris?

The lossless coupled test uses seed 3 and simulated time 0.315. Negative values indicate numerical energy loss. All other settings are held fixed within each row.

| Cells per side | Full step | Half step |
| ---: | ---: | ---: |
| 8 | −0.040423% | −0.001299% |
| 16 | −0.012543% | −0.000401% |
| 32 | −0.000404% | −0.0000127% |

The built-in tolerance on the 16³ run is 0.05%. Half steps reduce drift at the cost of twice as many updates. Grid size also changes the retained spectral modes, so compare the two columns within a grid.

### Repairs and scope

- Removed the 601-point ceiling from study curves and CSV exports. Seven cards were affected, covering general relativity, condensed matter, special relativity, signals, nonlinear dynamics, plasma and pointing. CSV checks confirm the selected sample is present with its calculated value.
- Added worked calculations, keyboard and drag controls, explicit discrete samples and randomization that changes both inputs. Corrected the magnetic deflection animation so its angular speed tracks the field and vanishes at zero.
- Added guidance on units, entropy, excited-state degeneracy, spin labels and reservoir evolution. The 14 guided readings remain interpretive. Of the 106 numerical cards, 32 have subject-specific 3D scenes. The others have numerical visualizations. A rendered scene alone does not establish a separate physical solver.
- Browser checks used Chromium offline with desktop and emulated touch layouts. Physical phones and other browser engines remain untested. The equation tests check implementation against stated models. They cannot verify every modeling assumption, source or research claim.

## Reproduction

The self-contained HTML is 22,348,855 bytes, an increase of 36,464 bytes from 04.6. It runs without a server. Blood 0.0.26 compiled six helpers to a 4,297-byte WebAssembly module and assembled the page. The Python assembler reused that module and reproduced exactly the same file. The browser runs the new physics in JavaScript. Five Blood tests passed with zero lint findings.

The complete ZIP includes the original R13 files, a per-study CSV, the check results, source templates, instructions and a checksum manifest. In the extracted Developer directory, start with `python3 unpack_release.py` and read the README for separate build and verification commands. The full reference rerun is opt-in.

HTML SHA-256  
`3bdd9da60451b059b34f6a12d3452a5d85031f4ab6c19d280a48e0d2da5ef15c`

Further reading includes [Ramsey on negative temperatures](https://doi.org/10.1103/PhysRev.103.20), [stochastic thermodynamics](https://arxiv.org/abs/1707.03759), and [MIT information theory lecture notes](https://ocw.mit.edu/courses/6-441-information-theory-spring-2016/pages/lecture-notes/).
