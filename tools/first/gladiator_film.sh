#!/bin/bash
# The Gladiator today, then drawn anew: the same hand, the same crowd (godot/scripts/first/film_gladiator.gd), the phone's picture, with its sound.   tools/first/gladiator_film.sh <out.mp4> [more game flags]
OUT=$(realpath -m "$1"); shift; RUN=${RUN:-$(mktemp -d)}; mkdir -p "$RUN"
FLOOR=${FLOOR:-floor2}
cd "$(dirname "$0")/../../godot"
[ -e override.cfg ] && { echo "override.cfg is there already"; exit 1; }
trap 'rm -f override.cfg' EXIT
printf '[display]\nwindow/size/viewport_width=1266\nwindow/size/viewport_height=584\n' > override.cfg
for w in ${WAYS:-0 1}; do
  timeout 700 xvfb-run -a godot --path . --rendering-driver opengl3 --resolution 1266x585 --fixed-fps 30 --write-movie "$RUN/$w.avi" -- \
    --only=gladfilm --first=1 --heroesfirst=$w --floor=$FLOOR --shots="$RUN" --bossintros=0 --phone=1266x585 --touch=1 "$@" > "$RUN/$w.log" 2>&1 &
done
wait
rm -f "$RUN/list"
for w in ${WAYS:-0 1}; do
  grep -E "^FILM |^FIRST |SCRIPT ERROR|^SPOT" "$RUN/$w.log" | sort | uniq -c | head -20
  ALL=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$RUN/$w.avi")
  read -r F L < <(grep -oE "^FILM [0-9.]+ (begins|ends)" "$RUN/$w.log" | awk '{print $2}' | paste -sd' ')
  ffmpeg -nostdin -v error -y -ss "$(awk "BEGIN{print $ALL - $L + $F - 0.03}")" -t "$(awk "BEGIN{print $L - $F - ($w == 0 ? ${CUT:-0} : 0)}")" -i "$RUN/$w.avi" -vf crop=1266:584:0:0 -c:v libx264 -preset slow -crf "${CRF:-20}" -pix_fmt yuv420p -c:a aac -b:a 160k "$RUN/$w.mp4"
  echo "file '$RUN/$w.mp4'" >> "$RUN/list"
done
ffmpeg -v error -y -f concat -safe 0 -i "$RUN/list" -c copy -movflags +faststart "$OUT"
ffprobe -v error -show_entries format=duration,size -of csv=p=0 "$OUT"
