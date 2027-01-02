#!/bin/bash
# HOW MUCH EACH MELD ADDS, beside seven of the melds there are, on one enemy, a crowd and a boss:  tools/hero_melds/nums.sh <work dir> [hero=warrior] [ids=a,b]   then  python3 tools/hero_melds/nums.py <work dir>/*.log
D=$1; C=${2:-warrior}; I=${3:-}; R=$(cd "$(dirname "$0")/../.." && pwd); mkdir -p "$D"; N=${N:-4}
for k in $(seq 0 $((N-1))); do timeout ${SECS:-900} godot --headless --path $R/godot --fixed-fps 30 -- --shots=/tmp/hero_melds_shots --only=herowords --herowords=1 --heroes6=1 --demonhero=1 --part=meldnums --who=$C --share=$k/$N ${I:+--ids=$I} > $D/$C.$k.log 2>&1 & done; wait
