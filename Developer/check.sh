#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
python3 hydrate.py
for project in core binder; do
  (cd "$project"; blood check; blood lint; blood test)
done
if [ ! -f Michael_Iris_04_3.html ]; then bash build.sh; fi
python3 integrity6.py Michael_Iris_04_3.html > integrity.json
for test in audit6 test6 system6 verify_crew portability6 textscan; do
  python3 -u "$test.py" Michael_Iris_04_3.html "$@"
done
