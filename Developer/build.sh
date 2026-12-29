#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
python3 hydrate.py
(cd core;blood build --target wasm32-unknown-unknown --emit cdylib -o ../iris.wasm)
(cd binder;blood run --release)
