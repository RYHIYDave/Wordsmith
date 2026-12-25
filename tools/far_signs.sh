#!/bin/bash
# THE SIGNS OF THE FINISHED BOSSES, SEEN FROM FAR, PICTURED (godot/scripts/check_far_signs.gd): tools/far_signs.sh <dir> [bosses; none: the six]
#   AT=0.5 at which part of the warning (several: 0.2,0.5,0.95); POSE=slam,tow these moves only; MORE="--way=1,1" what else is said. Two games at once.
OUT=$(realpath -m "$1"); shift; cd "$(dirname "$0")/.."; mkdir -p "$OUT"
export OUT AT=${AT:-0.5} POSE MORE WS_OPEN=1
one() {
  k=$1; export XDG_DATA_HOME="$OUT/data/$k"; mkdir -p "$XDG_DATA_HOME"
  timeout 900 xvfb-run -a godot --path godot --rendering-driver opengl3 --fixed-fps 30 -- --only=farsigns --boss=$k --newfights=$k --placesanew=${PLACES:-all} --farsigns=${SIGNS:-1} --bossintros=0 --stokerarrives=0 \
    --princessintro=0 --ratkingintro=0 --mothintro=0 --queenintro=0 --at=$AT --pose=$POSE --shots="$OUT" --phone=1266x585 --touch=1 $MORE > "$OUT/$k.log" 2>&1
  grep -E '^FARSIGNS|SCRIPT ERROR|SHADER ERROR|Parse Error' "$OUT/$k.log" | sort | uniq -c | sort -rn | head -40
}
export -f one
printf '%s\n' ${*:-chained ratking princess queen stoker moth} | xargs -P "${JOBS:-2}" -I{} bash -c 'one {}'
