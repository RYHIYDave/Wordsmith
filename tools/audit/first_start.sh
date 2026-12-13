#!/bin/bash
# AUDIT ONLY: a fresh install's first minute, as the app (no check switches): a new XDG_DATA_HOME, the screen filmed at 2 frames a
# second for 60 s; `--print-fps` each second. With "nonet" as $1 the app has no network at all (unshare -n).
OUT=${OUT:-/tmp/claude-0/s/746018829316/scratchpad/runs}/first_${1:-net}; rm -rf $OUT; mkdir -p $OUT/xdg
cd "$(dirname "$0")/../../godot"
D=:$((70 + RANDOM % 20))
Xvfb $D -screen 0 1280x720x24 > /dev/null 2>&1 & XP=$!
sleep 1
ffmpeg -loglevel error -f x11grab -framerate 2 -video_size 1280x720 -i $D -t 60 $OUT/f_%03d.png & FP=$!
t0=$(date +%s.%N)
if [ "$1" = nonet ]; then PRE="unshare -n"; else PRE=""; fi
DISPLAY=$D XDG_DATA_HOME=$OUT/xdg timeout 60 $PRE godot --path . --rendering-driver opengl3 --print-fps --resolution 1266x585 > $OUT/log.txt 2>&1
echo "ran $(echo "$(date +%s.%N) - $t0" | bc) s" >> $OUT/log.txt
wait $FP; kill $XP
ls $OUT/xdg -R | head -20 >> $OUT/log.txt
