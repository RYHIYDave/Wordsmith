#!/bin/bash
# THE DAILY FLOOR'S LIST WALKED (godot/scripts/daily/check_daily_walk.gd), each day in an app of its own:
#   tools/daily_walk.sh <out dir> [days, "1 2 3"; all 40] [at once, 3] [more flags, e.g. --race=1]
# One line a day in <out dir>/walk.txt.
OUT=$(realpath -m "$1"); mkdir -p "$OUT"; ROOT=$(cd "$(dirname "$0")/.." && pwd); DAYS=${2:-$(seq 1 40)}; AT=${3:-3}; shift 3; export OUT ROOT
day() { local H; H=$(mktemp -d); XDG_DATA_HOME=$H timeout 1500 godot --headless --path "$ROOT/godot" --fixed-fps 20 -- --only=dailywalk --run=1 --daily=1 --splash=0 \
  --phone=1266x585 --touch=1 --now=$((20810*86400+8*3600+($1-1)*86400)) --shots="$OUT/p" "${@:2}" > "$OUT/day$1.log" 2>&1
  { grep -h "^DAILYWALK day" "$OUT/day$1.log" || echo "DAILYWALK day $1 NO RESULT"; grep -h "SCRIPT ERROR" "$OUT/day$1.log" | sort | uniq -c; } >> "$OUT/walk.txt"; rm -rf "$H"; }
export -f day
echo $DAYS | tr ' ' '\n' | xargs -P "$AT" -I{} bash -c 'day "$@"' _ {} "$@"
