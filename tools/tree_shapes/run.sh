#!/bin/bash
# The shaped trees in the game: tools/tree_shapes/run.sh <part: dump|pics|pour|rules|arrows|finger|take> <out dir> [game flags]   (ON=iphone|glass (his iPhone at its own fineness)|pixel|se|tablet|tablet43: that screen, its notch; else SIZE=1266x585)
PART=$1; OUT=$(realpath -m "$2"); shift 2; HERE=$(cd "$(dirname "$0")/../.." && pwd); mkdir -p "$OUT"; cd "$HERE"
case "$ON" in
  iphone) SIZE=1278x589; DEV="--safe=89,0,89,32 --touchfit=1 --ptgp=1.333";;
  glass) SIZE=2556x1179; DEV="--safe=177,0,177,63 --touchfit=1 --ptgp=1.333";;
  pixel) SIZE=2424x1080; DEV="--safe=132,0,0,0 --touchfit=1 --android=1";;
  se) SIZE=1334x750; DEV="--touchfit=1";;
  tablet) SIZE=2360x1640; DEV="--touchfit=1";;
  tablet43) SIZE=2048x1536; DEV="--touchfit=1";;
esac
NEW="--heroes6=1 --heroes6open=1 --swipeholdall=1 --warrioranew=1 --warriormoves=1 --paintedmoves=1 --rangeranew=1 --mageanew=1 --brawleranew=1 --tinkereranew=1 --tinkturrets=1 --tinkdragons=1 --demonhero=1 --swipetrue=1 --fireanew=1 --cardstrue=1 --talentstrue=1 --heroedge=1 --crowdblows=1 --heroglowbehind=1 --necronew=1 --bossintros=0"
timeout ${SECS:-110} xvfb-run -a -s '-screen 0 2560x1700x24' godot --path godot --rendering-driver opengl3 --fixed-fps 30 -- --only=treeshapes --part=$PART --menusanew=1 $NEW --shots="$OUT" --phone=${SIZE:-1266x585} --touch=1 $DEV "$@" > "$OUT/$PART${TAG}.log" 2>&1
grep -hE "TREESHAPES|SCRIPT ERROR|Parse Error|written:|^  |at: .*(tree_shapes|talents)" "$OUT/$PART${TAG}.log" | cut -c1-400 | grep -v "set_use_vsync\|init_output_device\|audio_server\|^  *\[\|backtrace" | head -${LINES_MAX:-60}
