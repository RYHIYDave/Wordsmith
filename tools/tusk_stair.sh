#!/bin/bash
# THE STAIR OF THE TROLLS' JUNGLE PLAYED TO ITS END (check_tusk_stair.gd):  tools/tusk_stair.sh <out dir>   CLS="warrior brawler gladiator" SEEDS="1 2 3" LV=9 JOBS=4 GAME=<a frozen copy> MORE=<flags>
OUT=$(realpath -m "$1"); mkdir -p "$OUT"; ROOT=$(cd "$(dirname "$0")/.." && pwd); export OUT LV=${LV:-9} GAME=${GAME:-$ROOT/godot} MORE
one() { set -- $1; local L=$OUT/$1_$2.txt X; X=$(mktemp -d)
  XDG_DATA_HOME=$X timeout ${CAP:-500} godot --headless --path "$GAME" --fixed-fps 30 -- --only=tuskstair --portalrun=1 --splash=0 --phone=1266x585 --touch=1 --shop=fake --ad=fake --truehand=1 --newfights=done --hordes=1 \
    --placesanew=all --chiefjungle=1 --cls=$1 --seed=$2 --lv=$LV --shots="$OUT" $MORE > "$L" 2>&1; rm -rf "$X"; }
export -f one
for k in ${CLS:-warrior brawler gladiator}; do for s in ${SEEDS:-1 2 3}; do echo "$k $s"; done; done | xargs -P ${JOBS:-4} -I{} bash -c 'one "{}"'
grep -hE "^(STAIR|LIFE) " "$OUT"/*.txt; grep -lE "SCRIPT ERROR" "$OUT"/*.txt
