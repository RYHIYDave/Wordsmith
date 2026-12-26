#!/bin/bash
# dead.sh <name> <classes> <hands> <fights> [more]   one process of the measure, nothing drawn
S=${S:-/tmp/censor}; N=$1; C=$2; H=$3; F=$4; shift 4; mkdir -p $S/dead
cd "${REPO:-$PWD}"
WS_PROFILE_CLS="$C" WS_RK_FIGHTS=$F timeout ${T:-600} godot --headless --path godot --fixed-fps 30 -- --only=ratkingdeadly --boss=censor --hands=$H --shots=$S/dead --phone=1266x585 --touch=1 --newfights=censor --censorlight=1 --censorbusts=${B:-1} --placesanew=15 --warrioranew=1 --mageanew=1 --rangeranew=1 --swipehold=1 --bossintros=0 "$@" > $S/dead/$N.log 2>&1
