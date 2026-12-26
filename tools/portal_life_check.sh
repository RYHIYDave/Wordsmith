#!/bin/bash
# THE PORTAL RUN, a hero's life with the app truly closed and opened between its steps, the save alone carried over (check_portal_run.gd `_app1` to `_app7`):
# tools/portal_life_check.sh <out dir>. Then old saves, one of each: floor 1, 7, 12, 20, past it (`_app8`).
OUT=$(realpath -m "$1"); mkdir -p "$OUT"; ROOT=$(cd "$(dirname "$0")/.." && pwd); GAME=${GAME:-$ROOT/godot}; X=$(mktemp -d)
go() { local H=$1 L=$2; shift 2; XDG_DATA_HOME=$H timeout 280 godot --headless --path "$GAME" --fixed-fps 30 -- --only=portalsave --splash=0 --phone=1266x585 --touch=1 --shots="$OUT" --newfights=done --ad=fake "$@" $MORE > "$OUT/$L.txt" 2>&1; }
for s in 1 2 3 4 5 6; do go "$X" "app$s" --what=app$s --portalrun=1; done
# (the switch off, whatever else MORE turns on)
MORE=${MORE//--portalrun=1/} go "$X" app7 --what=app7 --run=1 --portalrun=0
U=$(find "$X" -name wordsmith_save.json -printf '%h' -quit); U=${U#$X/}
for q in 1:0:0 7:6:0 12:11:0 20:19:0 20:22:3; do
  Y=$(mktemp -d); mkdir -p "$Y/$U"
  python3 - "$ROOT/docs/audit/2026-12-23/one-life/old_saves/normal.json" "$Y/$U/wordsmith_save.json" $q <<'P'
import json, sys
d = json.load(open(sys.argv[1])); way, cleared, endless = map(int, sys.argv[3].split(':')); r = d['run']
r.update(way=way, cleared=cleared, depth=way)
for k in ('keep', 'visit', 'endless', 'portal'): r.pop(k, None)
if endless: r['endless'] = endless
json.dump(d, open(sys.argv[2], 'w'))
P
  go "$Y" "old_${q//:/_}" --what=app8 --portalrun=1; rm -rf "$Y"
done
rm -rf "$X"; grep -hE "^PORTALRUN|SCRIPT ERROR|Parse Error" "$OUT"/app?.txt "$OUT"/old_*.txt
