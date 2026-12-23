#!/bin/bash
S=/tmp/claude-0/s/148274827120/scratchpad; IFS='|' read k a b x <<< "$1"; mkdir -p $S/rawfair; X=$(mktemp -d $S/x.XXXX)
if [ $k = F ]; then export OL_SEEDS=$x OL_FLOORS=$b WS_AUTORUN_CAP=100; A="--only=ol_floor --cls=$a"
else export WS_PROFILE_SIDES=on WS_PROFILE_PLAYERS=$x WS_PROFILE_REACT=0.6 WS_PROFILE_CLS="$b"; [ $x = good ] && export WS_PROFILE_CAP=120 || export WS_PROFILE_CAP=75; A="--only=ol_boss --boss=$a"; fi
XDG_DATA_HOME=$X timeout 1200 godot --headless --path $S/m2/godot --fixed-fps 30 -- $A --fair=1 --bossfallen=1 --shots=$X --phone=1266x585 --touch=1 > "$S/rawfair/${k}_${a}_${b// /_}_$x.txt" 2>&1; rm -rf $X
