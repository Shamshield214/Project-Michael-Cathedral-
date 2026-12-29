# First development revision — expanded 3D camera input

- Baseline: Iris 04.3, preserved in its own commit and verified with a byte-exact modular rebuild.
- The Volume lab, Explore 3D and coupled Iris share pointer capture and cancellation logic.
- Primary pointer tracking ignores secondary touches and right-button input, and stops on cancellation, release or lost capture. Mouse drags cannot continue after button release.
- Each of these routes has a dedicated Expand view button. The same canvas moves into a fixed in-page expanded wrapper, maintaining the camera and solver. Escape collapses it. Keyboard rotation remains available.
- Numerical equations, WebAssembly, archives, audio, and Scripture are unchanged.
- Development HTML SHA-256: `8add821b8323290ced8e53b1d5750b54f4273747cd5eefe2adc981135179d2c3`.
- Node: 17 executable scripts parsed, 31 numerical checks passed, 106 reference points and 954 boundary/default combinations passed, 1,200 synthetic transfer packets passed. New orbit input tests passed (pointer isolation, cancellation, keyboard, tilt clamp).
- Real browser interaction is **not yet verified**. Local Chromium failed to launch. Added automated desktop/phone-width browser tests for the three 3D canvases and the transfer lab. Touch hardware, visual accessibility and all legacy browser controls still need independent checks.
- No real model participant data was generated.
