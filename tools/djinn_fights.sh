#!/usr/bin/env bash
# THE FIRE DJINN FOUGHT many times without pictures, a table: tools/djinn_fights.sh [seeds, "1 2"] [classes]   (check_djinn_fight.gd)
cd "$(dirname "$0")/.."; T=$(mktemp -d); N=0
for s in ${1:-1 2}; do for c in ${2:-warrior mage ranger}; do for k in ${KINDS:-careful careless}; do
  timeout 260 godot --headless --path godot --fixed-fps 30 -- --only=djinn --desert=1 --place=${LAY:-town} --fight=$k --cls=$c --seed=$s --shots="$T" --phone=1266x585 --touch=1 > "$T/$c.$k.$s" 2>&1 &
  N=$((N+1)); [ $((N % ${JOBS:-4})) = 0 ] && wait
done; done; done; wait
[ -n "$TRACE" ] && grep -H "DJINN trace" "$T"/* | sed "s|.*/||"
grep -h "DJINN FIGHT" "$T"/*; grep -h -A3 "SCRIPT ERROR" "$T"/* | sort | uniq -c | sort -rn | head -12
