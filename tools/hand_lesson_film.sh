#!/bin/bash
# THE FIRST HAND SHOWN AT THE STRANGER, FILMED (check_hand_lesson.gd --part=film): tools/hand_lesson_film.sh <out.mp4>. 1266 x 584, with its sounds.
set -e
ROOT=$(cd "$(dirname "$0")/.." && pwd); OUT=$(realpath -m "$1"); RUN=$(mktemp -d); cd "$ROOT/godot"
[ -e override.cfg ] && { echo "godot/override.cfg is there already"; exit 1; }
trap 'rm -f "$ROOT/godot/override.cfg"; rm -rf "$RUN"' EXIT
printf '[display]\nwindow/size/viewport_width=1266\nwindow/size/viewport_height=584\n' > override.cfg
XDG_DATA_HOME="$RUN" timeout 1500 xvfb-run -a -s '-screen 0 1300x620x24' godot --path . --rendering-driver opengl3 --fixed-fps 30 --write-movie "$RUN/f.avi" -- --only=handlesson --royallesson=1 --part=film --shots="$RUN" --phone=1266x585 --touch=1 --ptgp=1.333 > "$RUN/log" 2>&1 || true
grep -a 'HAND\|SCRIPT ERROR' "$RUN/log"
# (from where it begins to where it is through)
read -r A B <<< "$(grep -a -o 'from frame [0-9]*\|through, frame [0-9]*' "$RUN/log" | grep -o '[0-9]*$' | tr '\n' ' ')"
T() { python3 -c "print(($1)/30)"; }
CUT="[0:v]trim=$(T $A+4):$(T $B),setpts=PTS-STARTPTS,crop=1266:584:0:0[w];[0:a]atrim=$(T $A+4):$(T $B),asetpts=PTS-STARTPTS,loudnorm=I=-17:TP=-2,aresample=48000[b]"
ffmpeg -v error -y -i "$RUN/f.avi" -filter_complex "$CUT" -map '[w]' -map '[b]' -c:v libx264 -crf 23 -preset medium -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart "$OUT"
ffprobe -v error -show_entries stream=codec_type,width,height,duration -of csv "$OUT"; ls -la "$OUT"
