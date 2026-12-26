#!/bin/bash
# run.sh <what> <outdir name> [more args]   one run of the check, its lines at the end; stopped at once if a script does not parse
S=${S:-/tmp/censor}; W=$1; O=$S/$2; shift 2; mkdir -p $O; G=$O/$W${TAG}.log
cd "${REPO:-$PWD}"
timeout ${T:-110} xvfb-run -a godot --path godot --rendering-driver opengl3 --fixed-fps 30 -- --only=${ONLY:-censculp} --what=$W --shots=$O --phone=1266x585 --touch=1 --newfights=censor --censorlight=1 --censorbusts=${B:-1} --placesanew=15 --warrioranew=1 --mageanew=1 --rangeranew=1 --swipehold=1 --bossintros=${I:-0} "$@" > $G 2>&1 &
P=$!
while kill -0 $P 2>/dev/null; do sleep 0.5; if grep -aq "Parse Error\|Failed to load script\|Compile Error" $G; then sleep 1; pkill -P $P 2>/dev/null; kill $P 2>/dev/null; break; fi; done
wait $P 2>/dev/null; echo "exit $?"
grep -a "CENSCULP\|CENSFIGHT\|CENSANEW\|SCRIPT ERROR\|SHADER ERROR\|Parse Error\|ERROR:" $G | grep -av "status < 0" | awk '!a[$0]++' | head -${L:-30} | cut -c1-${C:-260}; grep -a -A3 "SCRIPT ERROR" $G | awk '!a[$0]++' | head -${E:-16} | cut -c1-200
