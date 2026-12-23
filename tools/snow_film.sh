#!/usr/bin/env bash
# THE FILM OF THE BATTLE THAT STOPPED, from the running game with its sound: tools/snow_film.sh <out.mp4> [more arguments for the game]
set -e
OUT=$(realpath -m "$1"); shift
RUN=$(mktemp -d)
cd "$(dirname "$0")/.."
# (the recorder takes the project's own size: told the phone's for this run alone)
printf '[display]\nwindow/size/viewport_width=1266\nwindow/size/viewport_height=584\n' > godot/override.cfg
trap 'mv -f godot/override.cfg "$RUN/" 2>/dev/null || true' EXIT
timeout 1500 xvfb-run -a -s "-screen 0 1280x720x24" godot --path godot --rendering-driver opengl3 --fixed-fps 30 --write-movie "$RUN/w.avi" -- \
  --only=snowbattle --snow=1 --place=battle --battle=film --trial=10 --shots="$RUN" --phone=1266x585 --touch=1 "$@" > "$RUN/log" 2>&1 || true
grep -a 'BATTLE\|SCRIPT ERROR' "$RUN/log" || true
ffprobe -v error -show_entries stream=width,height -of csv=p=0 "$RUN/w.avi"
# (what is before the floor stands laid is cut: SKIP seconds)
ffmpeg -v error -y -ss "${SKIP:-1}" -i "$RUN/w.avi" -vf "crop=trunc(iw/2)*2:trunc(ih/2)*2" -c:v libx264 -crf 28 -preset medium -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart "$OUT"
ffprobe -v error -show_entries format=duration,size -of csv=p=0 "$OUT"
echo "run kept in $RUN"
