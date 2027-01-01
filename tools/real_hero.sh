#!/bin/bash
# HOW STRONG A REAL HERO IS (godot/scripts/check_real_hero.gd): the same hero played level after level: tools/real_hero.sh <out dir>   CLS="warrior mage ranger cleric" SEEDS="1 2" TO=7 JOBS=4 GAME=<a frozen copy>
OUT=$(realpath -m "$1"); mkdir -p "$OUT"; ROOT=$(cd "$(dirname "$0")/.." && pwd); export OUT GAME=${GAME:-$ROOT/godot} TO=${TO:-7} MORE
one() { local L=$OUT/run_$1_$2.txt X; grep -q "^REALHERO DONE" "$L" 2>/dev/null && return; X=$(mktemp -d)
  XDG_DATA_HOME=$X timeout ${SECS:-2400} godot --headless --path "$GAME" --fixed-fps 30 -- --only=realhero --portalrun=1 --splash=0 --phone=1266x585 --touch=1 --shop=fake --ad=fake --truehand=1 --cls=$1 --seed=$2 --to=$TO --shots="$OUT" $MORE > "$L" 2>&1; rm -rf "$X"; }
export -f one
for s in ${SEEDS:-1}; do for k in ${CLS:-warrior mage ranger cleric}; do echo "$k $s"; done; done | xargs -P ${JOBS:-4} -L1 bash -c 'one $0 $1'
grep -hE "^REALHERO [{]" "$OUT"/run_*.txt
