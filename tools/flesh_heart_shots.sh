#!/bin/bash
# The Fleshmancer's last act and his end, in the running game, the phone's picture, a picture every tenth of a second, nothing written over it:
#   tools/flesh_heart_shots.sh <out dir> [gives,swims,stuck,beat,bite,end]
OUT=$(realpath -m "$1"); mkdir -p "$OUT"; cd "$(dirname "$0")/.."
timeout ${SECS:-600} xvfb-run -a godot --path godot --rendering-driver opengl3 --fixed-fps 30 -- --only=fleshfight --what=heart --quick=1 --asfilm=1 --bossintros=0 ${2:+--pose=$2} --fleshanew=1 --fleshfight=1 --prisonanew=1 --shots="$OUT" --phone=1266x585 --touch=1 > "$OUT/run.log" 2>&1
grep -E "^HEART|^FLESHFIGHT|SCRIPT ERROR|SHADER ERROR|at: .*flesh" "$OUT/run.log" | sort | uniq -c | head -20
