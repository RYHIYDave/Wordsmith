#!/bin/bash
# How deadly the Queen of Glass's new fight is (godot/scripts/check_gqueen_deadly.gd): tools/gqueen_deadly.sh <dir> [heroes, one run each] [fights] [far: 1]
OUT=$(realpath -m "$1"); ROOT=$(cd "$(dirname "$0")/.." && pwd); mkdir -p "$OUT"; cd "$ROOT/godot"; rm -f "$OUT"/deadly_*.log
for c in ${2:-warrior brawler mage ranger warlock tinkerer}; do
  WS_RK_FIGHTS="${3:-2}" WS_PROFILE_CLS="$c" timeout 1500 godot --headless --path . --fixed-fps 30 -- --only=gqueendeadly --boss=gqueen --gqueenfight=1 --placesanew=18 --far="${4:-0}" --shots="$OUT" --phone=1266x585 --touch=1 > "$OUT/deadly_$c.log" 2>&1 &
done; wait
python3 "$ROOT/tools/gqueen_deadly.py" "$OUT"
