#!/bin/bash
# HOW HARD EVERYTHING HITS A REAL HERO (godot/scripts/check_hits.gd): tools/hits.sh <out dir> boss|foes|crowd <level:card> ...
#   CLS="warrior mage ranger cleric" HAND=still,never BUTTON=hold|tap N=1 TURN=0 JOBS=4 GAME=<a frozen copy>. One process a level:card and hero; then tools/hits.py <dir>.
OUT=$(realpath -m "$1"); W=$2; shift 2; mkdir -p "$OUT"; ROOT=$(cd "$(dirname "$0")/.." && pwd); export OUT W GAME=${GAME:-$ROOT/godot} HAND=${HAND:-still} BUTTON=${BUTTON:-hold} N=${N:-1} TURN=${TURN:-0} MORE WS_REAL=${WS_REAL:-1}
one() { local L=$OUT/${W}_${1/:/_}_$2_${HAND/,/+}_${BUTTON}_$TURN.txt X; grep -q "^HITS DONE" "$L" 2>/dev/null && return; X=$(mktemp -d)
  XDG_DATA_HOME=$X timeout ${SECS:-900} godot --headless --path "$GAME" --fixed-fps 30 -- --only=hits --portalrun=1 --splash=0 --phone=1266x585 --touch=1 --shop=fake --ad=fake --bossintros=0 --what=$W --fair=$1 --cls=$2 \
    --hand=$HAND --button=$BUTTON --n=$N --turn=$TURN --shots="$OUT" $MORE > "$L" 2>&1; rm -rf "$X"; }
export -f one
for f in "$@"; do for k in ${CLS:-warrior mage ranger cleric}; do echo "$f $k"; done; done | xargs -P ${JOBS:-4} -L1 bash -c 'one $0 $1'
