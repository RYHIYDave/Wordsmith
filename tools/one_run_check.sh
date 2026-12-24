#!/bin/bash
# ONE RUN, ONE LIFE: its long chain (godot/scripts/check_one_run.gd), the app truly closed and opened between its steps, the save alone
# carried over:  tools/one_run_check.sh <out dir>. Steps 1 to 5, then an old save of each kind (docs/audit/2026-12-23/one-life/old_saves).
OUT=$(realpath -m "$1"); mkdir -p "$OUT"; ROOT=$(cd "$(dirname "$0")/.." && pwd); HOME_=$(mktemp -d)
one() { # <save home> <log> <more flags>
  local X=$1 L=$2; shift 2
  XDG_DATA_HOME=$X timeout 280 godot --headless --path "$ROOT/godot" --fixed-fps 30 -- --only=onerun --run=1 --splash=0 --phone=1266x585 --touch=1 --shots="$OUT" "$@" $MORE > "$OUT/$L.txt" 2>&1
}
old() { # <normal|hardcore>
  local X; X=$(mktemp -d); local F="$ROOT/docs/audit/2026-12-23/one-life/old_saves/$1.json"
  local U; U=$(find "$HOME_" -name wordsmith_save.json -printf '%h' -quit)
  mkdir -p "$X/${U#$HOME_/}"; cp "$F" "$X/${U#$HOME_/}/wordsmith_save.json"
  one "$X" "old_$1" --step=6 --old="$F"
}
for s in 1 2 3 4 5; do
  A=(); [ $s = 2 ] && A=(--ad=fake)
  one "$HOME_" "step$s" --step=$s "${A[@]}"
  [ $s = 1 ] && { old normal & old hardcore & }
done
wait
grep -hE "^ONERUN|SCRIPT ERROR" "$OUT"/step*.txt "$OUT"/old_*.txt
