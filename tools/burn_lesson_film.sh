#!/bin/bash
# THE FIRST BURN SHOWN, FILMED (check_burn_tut.gd --part=film): tools/burn_lesson_film.sh <out.mp4>. The whole of it at the phone's shape, 1266 x 584, with its sounds.
set -e
ROOT=$(cd "$(dirname "$0")/.." && pwd); OUT=$(realpath -m "$1"); RUN=$(mktemp -d); cd "$ROOT/godot"
[ -e override.cfg ] && { echo "godot/override.cfg is there already"; exit 1; }
trap 'rm -f "$ROOT/godot/override.cfg"; rm -rf "$RUN"' EXIT
printf '[display]\nwindow/size/viewport_width=1266\nwindow/size/viewport_height=584\n' > override.cfg
XDG_DATA_HOME="$RUN" timeout 1500 xvfb-run -a -s '-screen 0 1300x620x24' godot --path . --rendering-driver opengl3 --fixed-fps 30 --write-movie "$RUN/f.avi" -- --only=burntut --part=film --shots="$RUN" --phone=1266x585 --touch=1 --ptgp=1.333 > "$RUN/log" 2>&1 || true
grep -a 'BURNTUT\|SCRIPT ERROR' "$RUN/log"
A=$(grep -a -o 'starts at frame [0-9]*' "$RUN/log" | grep -o '[0-9]*$')
ffmpeg -v error -y -ss "$(python3 -c "print(($A+4)/30)")" -i "$RUN/f.avi" -vf "crop=1266:584:0:0" -c:v libx264 -crf 22 -preset medium -pix_fmt yuv420p -af "loudnorm=I=-17:TP=-2,aresample=48000" -c:a aac -b:a 128k -movflags +faststart "$OUT"
ffprobe -v error -show_entries stream=codec_type,width,height,duration -of csv "$OUT"
