#!/bin/bash
# The shaped trees in the game: tools/tree_shapes/run.sh <part: dump|pics|pour|rules> <out dir> [game flags]   (SIZE=1024x768: a tablet)
PART=$1; OUT=$(realpath -m "$2"); shift 2; HERE=$(cd "$(dirname "$0")/../.." && pwd); mkdir -p "$OUT"; cd "$HERE"
NEW="--heroes6=1 --heroes6open=1 --swipeholdall=1 --warrioranew=1 --warriormoves=1 --paintedmoves=1 --rangeranew=1 --mageanew=1 --brawleranew=1 --tinkereranew=1 --tinkturrets=1 --tinkdragons=1 --demonhero=1 --swipetrue=1 --fireanew=1 --cardstrue=1 --talentstrue=1 --heroedge=1 --crowdblows=1 --heroglowbehind=1 --necronew=1 --bossintros=0"
timeout ${SECS:-110} xvfb-run -a godot --path godot --rendering-driver opengl3 --fixed-fps 30 -- --only=treeshapes --part=$PART --menusanew=1 $NEW --shots="$OUT" --phone=${SIZE:-1266x585} --touch=1 "$@" > "$OUT/$PART.log" 2>&1
grep -hE "TREESHAPES|SCRIPT ERROR|Parse Error|written:|^  |at: .*(tree_shapes|talents)" "$OUT/$PART.log" | cut -c1-400 | grep -v "set_use_vsync\|init_output_device\|audio_server\|^  *\[\|backtrace" | head -${LINES_MAX:-60}
