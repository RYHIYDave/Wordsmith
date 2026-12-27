#!/bin/bash
# THE FIRST WORD AND THE FIRST MELD SHOWN, FILMED (check_smith_lessons.gd --part=film): tools/smith_lessons_film.sh <out.mp4>. Both, one after the other, 1266 x 584, with their sounds.
set -e
ROOT=$(cd "$(dirname "$0")/.." && pwd); OUT=$(realpath -m "$1"); RUN=$(mktemp -d); cd "$ROOT/godot"
[ -e override.cfg ] && { echo "godot/override.cfg is there already"; exit 1; }
trap 'rm -f "$ROOT/godot/override.cfg"; rm -rf "$RUN"' EXIT
printf '[display]\nwindow/size/viewport_width=1266\nwindow/size/viewport_height=584\n' > override.cfg
XDG_DATA_HOME="$RUN" timeout 1500 xvfb-run -a -s '-screen 0 1300x620x24' godot --path . --rendering-driver opengl3 --fixed-fps 30 --write-movie "$RUN/f.avi" -- --only=smithlessons --part=film --shots="$RUN" --phone=1266x585 --touch=1 --ptgp=1.333 > "$RUN/log" 2>&1 || true
grep -a 'SMITH\|SCRIPT ERROR' "$RUN/log"
# (from where each begins to where each is through)
read -r A B C D <<< "$(grep -a -o 'from frame [0-9]*\|through, frame [0-9]*' "$RUN/log" | grep -o '[0-9]*$' | tr '\n' ' ')"
T() { python3 -c "print(($1)/30)"; }
CUT="[0:v]trim=$(T $A+4):$(T $B),setpts=PTS-STARTPTS[v0];[0:a]atrim=$(T $A+4):$(T $B),asetpts=PTS-STARTPTS[a0];[0:v]trim=$(T $C+4):$(T $D),setpts=PTS-STARTPTS[v1];[0:a]atrim=$(T $C+4):$(T $D),asetpts=PTS-STARTPTS[a1];[v0][a0][v1][a1]concat=n=2:v=1:a=1[v][a];[v]crop=1266:584:0:0[w];[a]loudnorm=I=-17:TP=-2,aresample=48000[b]"
ffmpeg -v error -y -i "$RUN/f.avi" -filter_complex "$CUT" -map '[w]' -map '[b]' -c:v libx264 -crf 23 -preset medium -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart "$OUT"
ffprobe -v error -show_entries stream=codec_type,width,height,duration -of csv "$OUT"; ls -la "$OUT"
