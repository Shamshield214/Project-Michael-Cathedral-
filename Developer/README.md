# Cathedral developer source — Iris 04.3

The original standalone release is reconstructed from editable templates, the preserved Blood/Wasm numerical core and hash-checked binary payloads. The archived original 04.0 on the main branch is unaffected.

## Build locally, offline

Python 3 and Node.js are sufficient to assemble and validate the existing Wasm build:

```sh
cd Developer
python3 assemble.py
node test_transfer.js Michael_Iris_04_3.html
python3 integrity6.py Michael_Iris_04_3.html
```

Expected baseline HTML SHA-256: `c201d2c2abc52e798e3e2a75b58327f72fb6f2d8180198293bb171f3fdc05690` (21,677,415 bytes). Baseline was reproduced before making functional changes. The payload manifest verifies every part and whole asset before expanding its placeholder. Part files are intentional; they allow big payloads to be stored without putting giant Base64 literals into editable source. Generated templates and HTML are ignored by Git.

Edit `web/*.template.html`, `web/transfer_*.js`, `web/companions.js`, `web/crew.css`, or Blood sources. Do not edit hydrated HTML directly. Run `hydrate.py` to regenerate it. The original archive and Scripture digests remain fixed unless deliberately revised and reviewed.

To recompile with Blood, install the original Blood 0.0.26 toolchain, Clang 19 and wasm-ld 19, then run `bash build.sh`. The preserved binary is used by the Python build. The Blood compiler was unavailable during the 04.3 audit.

For a real browser test, install playwright and Chromium, then run `python3 test_transfer_browser.py Michael_Iris_04_3.html`. The prior 04.3 audit reported the local Chromium executable unavailable. The downstream browser tests are distinct from the Node checks.

The experiment's answer key is in the controller. Use a separate fresh session for each participant packet; attach original immutable 04.2 only in condition E. Never treat synthetic test fixtures or model agreement as research outcomes. Review historical archives before sharing outside this private repository.

## First development revision: orbit controls

The exact 04.3 source baseline is preserved by commit `3bea7b6eb21daca9202c64a22624ba47225415f00089e110026a5f49ea74f645`. Subsequent development builds intentionally have a different HTML digest. The development build artifact is not a new signed-off release.

The three 3D routes now share a pointer-capture controller and an expandable view that keeps the same canvas and simulation. Run `node test_orbit.js Michael_Iris_04_3.html` for pointer and keyboard logic; `python test_orbit_browser.py Michael_Iris_04_3.html` runs canvas interaction checks at desktop and phone sizes. Local Node tests passed; real browser rendering is pending because Chromium could not launch in the local runtime. GitHub Actions is configured to run both browser tests in a proper Chromium environment.
