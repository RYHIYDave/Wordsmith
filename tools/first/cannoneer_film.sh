#!/bin/bash
# THE CANNONEER: FIRST LOOK: the same film twice, today's and the new one, joined.   tools/first/cannoneer_film.sh <out dir> [now|new|both] [more game flags]
#   KEEP=<dir>: the raw films and logs stay there. writes <out dir>/now.mp4, new.mp4 and, for both, 2_first_look.mp4
OUT=$(realpath -m "$1"); WHICH=${2:-both}; shift 2; HERE=$(cd "$(dirname "$0")/../.." && pwd); RUN=${KEEP:-$(mktemp -d)}; mkdir -p "$OUT" "$RUN"; RUN=$(realpath "$RUN")
FLOOR=${FLOOR:---floor=floor11 --spot=91.5,61.5 --guests=floor2v3}
cd "$HERE/godot"
[ -e override.cfg ] || printf '[display]\nwindow/size/viewport_width=1266\nwindow/size/viewport_height=584\n' > override.cfg
one() { mkdir -p "$RUN/$1"
  timeout 900 xvfb-run -a godot --path . --rendering-driver opengl3 --resolution 1266x585 --fixed-fps 30 --write-movie "$RUN/$1/f.avi" -- \
    --only=herofilm --scene=first --cls=cannoneer --heroesfirst=$2 --kinds=skeleton $FLOOR "${@:3}" --shots="$RUN/$1" --phone=1266x585 --touch=1 > "$RUN/$1/log.txt" 2>&1
  grep -E "^FILM |SCRIPT ERROR|^SPOT|^NOTE|Parse Error|^ERROR.*first" -A1 "$RUN/$1/log.txt" | grep -v "^--" | cut -c1-240 | head -40
  python3 "$HERE/tools/hero_film_cut.py" "$RUN/$1" "$RUN/$1" cannoneer | head -3; cp "$RUN/$1/cannoneer.mp4" "$OUT/$1.mp4"; }
if [ "$WHICH" != new ]; then one now 0 "$@" & fi
if [ "$WHICH" != now ]; then one new 1 "$@" & fi
wait; rm -f override.cfg
if [ "$WHICH" = both ]; then ffmpeg -nostdin -v error -y -i "$OUT/now.mp4" -i "$OUT/new.mp4" -filter_complex "[0:v][0:a][1:v][1:a]concat=n=2:v=1:a=1[v][a]" -map "[v]" -map "[a]" -c:v libx264 -preset slow -crf 19 -pix_fmt yuv420p -r 30 -c:a aac -b:a 160k -movflags +faststart "$OUT/2_first_look.mp4"; ffprobe -v error -show_entries format=duration,size -of csv=p=0 "$OUT/2_first_look.mp4"; fi
