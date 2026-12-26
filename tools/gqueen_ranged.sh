#!/bin/bash
# The Queen of Glass fought from far, six to eight tiles off (godot/scripts/check_gqueen_ranged.gd), or from near and written down the same way:
# tools/gqueen_ranged.sh <dir> [heroes] [fights each] [far | watch]
OUT=$(realpath -m "$1"); ROOT=$(cd "$(dirname "$0")/.." && pwd); mkdir -p "$OUT"; cd "$ROOT/godot"; H=${4:-far}; rm -f "$OUT"/${H}_*.log
for c in ${2:-ranger mage}; do
  WS_RK_FIGHTS="${3:-3}" WS_PROFILE_CLS="$c" timeout 900 godot --headless --path . --fixed-fps 30 -- --only=gqueendeadly --boss=gqueen --gqueenfight=1 --placesanew=18 --rangedhand=$H --hands=middling --shots="$OUT" --phone=1266x585 --touch=1 > "$OUT/${H}_$c.log" 2>&1 &
done; wait
python3 "$ROOT/tools/gqueen_ranged.py" "$OUT" $H
