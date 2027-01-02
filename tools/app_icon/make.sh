#!/bin/bash
# THE SIX ICONS AND THEIR SHEET, made from nothing: tools/app_icon/make.sh [out dir] [samples 1..5]
# Each is built solid and lit (icon.cpp, with the title's own painter), then what stands behind it and what flies over it is laid on (over.py); sheet.py shows them
# as a phone does. Needs g++ with OpenMP, python3 with numpy and Pillow. Nothing by chance: the same again each time.
set -e
D="$(cd "$(dirname "$0")" && pwd)"; O="${1:-$D/../../docs/mockups/app_icon/2027-01-02}"; N="${2:-4}"; T="$(mktemp -d)"; trap 'rm -rf "$T"' EXIT; mkdir -p "$O"
g++ -std=c++20 -O2 -march=native -ffast-math -fopenmp "$D/icon.cpp" -o "$T/icon"
names=(1_the_w 2_the_hammer 3_the_anvil 4_the_helm 5_the_hood 6_the_wheel); L=(); P=()
for i in 1 2 3 4 5 6; do f="$O/${names[i-1]}_1024.png"; L+=("$f"); { "$T/icon" $i "$N" "$T/$i" && python3 "$D/over.py" $i "$T/$i.raw" "$f"; } & P+=($!); done; for p in "${P[@]}"; do wait "$p"; done
python3 "$D/sheet.py" "$O/sheet.png" "${L[@]}"
