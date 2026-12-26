#!/bin/bash
# hl.sh <what> <outdir name> [more args]: a check that draws nothing (headless)
S=${S:-/tmp/censor}; W=$1; O=$S/$2; shift 2; mkdir -p $O; G=$O/$W${TAG}.log
cd "${REPO:-$PWD}"
timeout ${T:-110} godot --headless --path godot --fixed-fps 30 -- --only=${ONLY:-censculp} --what=$W --shots=$O --phone=1266x585 --touch=1 --newfights=censor --censorlight=1 --censorbusts=${B:-1} --placesanew=15 --warrioranew=1 --mageanew=1 --rangeranew=1 --swipehold=1 --bossintros=${I:-0} "$@" > $G 2>&1
echo "exit $?"; grep -a "CENSCULP\|CENSFIGHT\|CENSANEW\|SCRIPT ERROR\|SHADER ERROR\|Parse Error" $G | awk '!a[$0]++' | head -${L:-30} | cut -c1-${C:-260}; grep -a -A3 "SCRIPT ERROR\|Parse Error" $G | awk '!a[$0]++' | head -${E:-16} | cut -c1-200
