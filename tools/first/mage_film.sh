#!/bin/bash
# The Mage in the running game, today's and new (godot/scripts/first/film_mage.gd), with its sound: tools/first/mage_film.sh <out.mp4> <floor> [more game flags]
OUT=$(realpath -m "$1"); FLOOR=${2:-floor2}; shift; shift; RUN=${KEEP:-$(mktemp -d)}; mkdir -p "$RUN"
cd "$(dirname "$0")/../../godot"
[ -e override.cfg ] && { echo "override.cfg is there already"; exit 1; }
trap 'rm -f override.cfg; [ -z "$KEEP" ] && rm -rf "$RUN"' EXIT
printf '[display]\nwindow/size/viewport_width=1266\nwindow/size/viewport_height=584\n' > override.cfg
timeout 900 xvfb-run -a godot --path . --rendering-driver opengl3 --resolution 1266x585 --fixed-fps 30 --write-movie "$RUN/f.avi" -- \
  --only=mageanewfilm --firstfilm=1 "$@" --floor=$FLOOR --shots="$RUN" --phone=1266x585 --touch=1 > "${LOG:-$RUN/log}" 2>&1
L="${LOG:-$RUN/log}"; grep -E "^FILM |^HOLDS|^ANSWERS|^SEEN|SCRIPT ERROR|SPOT" -A1 "$L" | cut -c1-300 | head -40
LAST=$(grep -E "^FILM [0-9.]+ end" "$L" | awk '{print $2}'); ALL=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$RUN/f.avi")
FROM=$(awk "BEGIN{print $ALL - $LAST}")
ffmpeg -nostdin -v error -y -ss "$FROM" -t "$LAST" -i "$RUN/f.avi" -vf crop=1266:584:0:0 -c:v libx264 -preset slow -crf "${CRF:-23}" -maxrate 3000k -bufsize 6000k -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart "$OUT"
ffprobe -v error -show_entries format=duration,size -of csv=p=0 "$OUT"
