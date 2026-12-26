#!/bin/bash
# A floor left halfway by the way before (one_run.gd RUN), then opened with the portal on (portal_run.gd), the app truly closed between:
# tools/portal_save_check.sh <out dir>; check_portal_run.gd `leave`, `back`. Each a floor, and who had fallen on it.
OUT=$(realpath -m "$1"); mkdir -p "$OUT"; ROOT=$(cd "$(dirname "$0")/.." && pwd)
for q in ${CASES:-3: 3:stoker 9: 9:stag 9:mistwolf 2: 5:keyblade}; do
  f=${q%%:*}; d=${q#*:}; X=$(mktemp -d); L="$OUT/save_${f}_${d:-none}.txt"
  go() { XDG_DATA_HOME=$X timeout 280 godot --headless --path "$ROOT/godot" --fixed-fps 30 -- --only=portalsave --splash=0 --phone=1266x585 --touch=1 --shots="$OUT" --floor=$f --down=$d --newfights=done "$@"; }
  { go --what=leave --run=1 --portalrun=0; go --what=back --portalrun=1; } > "$L" 2>&1
  rm -rf "$X"; grep -hE "^PORTALRUN [0-9]|SCRIPT ERROR|Parse Error" "$L"
done
