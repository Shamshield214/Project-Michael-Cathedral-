# Project Michael · Iris 04.3
## Functional review and recursive information transfer pilot · December 29, 2026

**Status:** Pilot implemented and deterministic calculations tested. A live browser regression is still outstanding. No real participants have been run. Iris 04.2 remains unchanged.

### Release identity and cleanup

| Measure | Iris 04.2 | Iris 04.3 |
|---|---:|---:|
| Standalone HTML bytes | 21,991,667 | 21,677,415 |
| MiB | 20.97 | 20.67 |
| Net change | — | −314,252 bytes (−1.43%) |

Original SHA-256: `c42822cb278fce8c55e5433d7a66decff8c1f4dc25041b71faedb89f133835f1`

New SHA-256: `c201d2c2abc52e798e3e2a75b58327f72fb6f2d8180198293bb171f3fdc05690`

- Verified the original standalone HTML matches the HTML in the original complete ZIP. Its published checksums pass.
- About 96% of the original document consists of embedded data and media strings. No identical large Base64 payloads were found. Large removable code was not the main source of file size.
- Re-encoded the serpent illustration as lossless WebP. The original and new 640 × 360 RGBA rasters are pixel-for-pixel identical. This removes 255,533 decoded image bytes and approximately 340,712 encoded bytes.
- Recompressed the archive payload with gzip level 9. The original 12,478,113-byte decoded UTF-8 JSON is exactly unchanged; its compressed size dropped from 3,641,319 to 3,632,174 bytes.
- Removed an offline source-map directive for a map file that was not included. Preserved all existing numerical models, research, Scripture, illustrations and audio. No silent stripping of archival evidence or failed tests.
- Added the new lab under **Study labs → Reasoning transfer** and **Forge → Chat Bridge → Run transfer experiment**. Direct route: `#transfer`.
- Preserved the existing Wasm binary and Blood numerical sources; updated the Blood binder. The independent Python assembler reproduces the new release byte-for-byte. Blood compilation was not rerun.

### Current test evidence

| Test | Outcome |
|---|---|
| JavaScript syntax | 17 executable script blocks compiled by Node VM |
| Built-in numerical checks | 31/31 passed |
| Original independent lab reference points | 106/106 passed; maximum scaled error 1.203e−16 |
| Numeric lab boundaries and defaults | 954/954 finite outputs (9 combinations × 106 labs) |
| Transfer task packet and perfect-key fixture | 1,200 deterministic packets across 200 seeds × 6 arms |
| Negative cases | Mismatched IDs, malformed JSON, invalid numeric types, duplicate records, corrupted prompts, incomplete attachment and duplicate matched-cell checks passed |
| Ledger round trip | Key-checked prior-generation record and findings-only record regenerated; scoring recomputed from exact response |
| Data preservation | All original catalog, five Scripture dataset, entrance track and retained image/Wasm digest checks pass; replacement image has identical decoded pixels |
| Assembly | Both original and new standalone HTML reproduced byte-for-byte from templates and binaries using the binder-equivalent assembler |
| Real participant outcomes | **0**. All test responses were synthetic fixtures; none are present in the application ledger. |

The existing 04.2 release reported 113/113 named actions, 120 labs, 864 chamber runs, 600 Wasm-vs-JS comparisons and mobile layouts. Those logs are bundled under Checks/Inherited_04_2. They are historical evidence for the specific 04.2 release. They do not certify the new build.

**Outstanding:** The local browser runtime lacked its Chromium executable. A separate browser surface blocked filesystem navigation. A real browser interaction pass, audio, responsive layout and all legacy UI controls were therefore not rerun. The ZIP includes the existing test drivers and a new Playwright UI test for trial creation, grade, CSV/JSON, reload/import and 390/320px widths. The Blood toolchain was also unavailable. This audit does not establish exhaustive security, accessibility or physics validity.

### Experiment: IRIS transfer pilot

Research question: Does inherited structured context affect performance on new problems across fresh model sessions? Does key-checked prior work help a subsequent generation more than merely inheriting prior output?

| Arm | Participant receives |
|---|---|
| A | Question only |
| B | Three identical archive excerpts ordered by filename |
| C | The same excerpts with a QLE relationship map and labels |
| D | C plus the archived Sentinel protocol |
| E | D plus the exact original 04.2 HTML, attached manually |
| F | C with the same passages in a seeded alternate order |

The operator generates a participant packet with a neutral trial ID, eight seed-dependent tasks and a specified condition. Tasks cover mechanics, cost, authorship/provenance, confounding, graph optimization, Bayes, hidden dynamics and identifiability. The participant sees no answer key. Return structured JSON. The local controller scores independent answers using deterministic keys, stores the original text, calculates accuracy and Brier confidence, and retains unusable responses. Input/output tokens and elapsed seconds are optional and never guessed. A full-file trial with partial, unknown or missing attachment access is flagged and excluded from the eligible E calculation; attachment access is self-reported, not verified.

The experiment supports findings-only and verified-correction handoffs to a different seed. These are pilot comparisons, since content and length differ. The UI separates fresh independent trials from recurrent runs. The first pre-registered primary comparison is paired D minus A accuracy, matched within exact model/version/settings, task seed and replication. F vs C tests ordering while retaining the same excerpts and map. Scores are descriptive, not statistical or causal proof.

### Start the experiment

1. Open 04.3, select Study labs, then Reasoning transfer.
2. Save the protocol and write a fixed seed list, sample count, model settings and planned comparisons before testing. A first smoke batch can use seed 214, replication 1, exact model label and the six conditions in the generated order.
3. Create a trial. Copy or download its participant packet. In a fresh signed-out or history/memory-disabled session, paste only that packet. Use the same mode and tool-access conditions for every arm.
4. For E only, attach the original immutable 04.2 HTML. Review its private archive first; do not send the new controller or ledger to the participant.
5. Paste the model's exact response, record metrics if available, then validate and score. If it refuses, fails to answer or returns unusable output, record that failure. Keep pending trials visible rather than deleting inconvenient ones.
6. Export the JSON operator ledger and CSV when finished. Data is maintained in the current tab, not silently persisted or transmitted. Reopen/import to continue. For successive generations, select a scored prior packet and a different seed. Record each handoff condition separately.

### Research guardrails

- No trained weight modification and no autonomous cross-session learning are demonstrated. The mechanism is an external record, a context transfer and a deterministic correction protocol.
- Authorship, attribution and endorsement are treated separately. Source claims are retained as records, not verified merely because they appear in the archive.
- This is an inexpensive scoring/measurement pilot. Tasks may be too easy for advanced models, so ceiling effects are expected. The arms have unequal token lengths, the operator and participant are not truly blind to their inputs, E access is self-reported, and evidence explanations are not independently scored. Use matched-length controls, more difficult held-out tasks, independent human judging and a preregistered sample size before making a strong causal claim.
- A null result, worse performance, archive-access failure, or no token efficiency gain is a valid outcome. No model was asked to validate claims about the world during this implementation.
