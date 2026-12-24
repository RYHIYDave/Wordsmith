#!/bin/bash
# THE TINKERER PAINTED ANEW, all of her baked (tools/tinkerer_anew_bake.ts), a side a process, JOBS (4) at a time.   tools/tinkerer_anew_bake.sh [group ...]
cd "$(dirname "$0")/.." || exit 1
G=("$@"); [ ${#G[@]} = 0 ] && G=(tinkerer cards tinkerer-{secondwhistle,stickywrench,foremanswrench,borrowedspanner,rustywrench,goldplatedwrench})
for g in "${G[@]}"; do for v in 0 1 2 3 4 5 6 7; do echo "$g $v"; done; done | xargs -P "${JOBS:-4}" -L1 node --import tsx tools/tinkerer_anew_bake.ts || exit 1
for g in "${G[@]}"; do node --import tsx tools/tinkerer_anew_bake.ts "$g" join || exit 1; done
