#!/bin/bash
# Every stronghold's door and its light (tools/stronghold_gates.ts, .py): all layings of floors 6 to 10, four at a time, some two minutes; or those named: `place:laying ...`
cd "$(dirname "$0")/.." || exit 1
T=${WS_TMP:-node_modules/.cache/stronghold}; mkdir -p "$T"; export T
L=("$@"); [ ${#L[@]} = 0 ] && for q in quarry:floor6v3 ledge:floor7v3 canyon:floor8v3 pinewood:floor9; do for n in "" _n1 _n2 _n3; do L+=("$q$n"); done; done && L+=(fen:floor10v3 fen:floor10v3_n1 fen:floor10v3_n3 fen:floor10v3_n4)
printf '%s\n' "${L[@]}" | xargs -P 4 -I{} bash -c 'q={}; npx tsx tools/stronghold_gates.ts ${q%%:*} ${q#*:} "$T/${q#*:}.json" && python3 tools/stronghold_gates.py "$T/${q#*:}.json" ${q#*:}'
