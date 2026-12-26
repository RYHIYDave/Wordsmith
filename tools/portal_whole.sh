#!/bin/bash
# WHOLE LEVELS IN ONE GO (check_portal_play_film.gd `_whole`): tools/portal_whole.sh <out dir> <level> <card> ...   CLS="warrior mage ranger" SEEDS="1 2" JOBS=3 GAME=<a frozen copy>
OUT=$(realpath -m "$1"); LV=$2; shift 2; mkdir -p "$OUT"; ROOT=$(cd "$(dirname "$0")/.." && pwd); export OUT LV GAME=${GAME:-$ROOT/godot}
one() { set -- $1; local L=$OUT/$1_$2_$3.txt X; grep -q "^WHOLE" "$L" 2>/dev/null && return; X=$(mktemp -d)
  XDG_DATA_HOME=$X timeout 900 godot --headless --path "$GAME" --fixed-fps 30 -- --only=playfilm --portalrun=1 --splash=0 --phone=1266x585 --touch=1 --shop=fake --ad=fake --truehand=1 --race=1 --newfights=done --hordes=1 \
    --placesanew=all --whole=$1 --cls=$2 --seed=$3 --lv=$LV --shots="$OUT" $MORE > "$L" 2>&1; rm -rf "$X"; }
export -f one
for c in "$@"; do for k in ${CLS:-warrior mage ranger}; do for s in ${SEEDS:-1 2}; do echo "$c $k $s"; done; done; done | xargs -P ${JOBS:-3} -I{} bash -c 'one "{}"'
grep -hE "^WHOLE" "$OUT"/*.txt
