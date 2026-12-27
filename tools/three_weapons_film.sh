#!/bin/bash
# The Warrior's sword, axe and hammer, eight seconds each, bare and close, with their sound (film_three_weapons.gd): tools/three_weapons_film.sh <out.mp4>
OUT=$(realpath -m "$1"); RUN=$(mktemp -d); cd "${GAME:-$(dirname "$0")/../godot}" || exit 1
[ -e override.cfg ] && { echo "override.cfg is there already"; exit 1; }
trap 'rm -f override.cfg; rm -rf "$RUN"' EXIT
printf '[display]\nwindow/size/viewport_width=1266\nwindow/size/viewport_height=584\n' > override.cfg
XDG_DATA_HOME=$RUN/x timeout 900 xvfb-run -a godot --path . --rendering-driver opengl3 --resolution 1266x585 --fixed-fps 30 --write-movie "$RUN/m.avi" -- \
  --only=threefilm --whirl1=1 --barefilm=1 --hordes=0 --shots="$RUN" --phone=1266x585 --touch=1 > "$RUN/log" 2>&1
grep -E "^FILM |^ENDS |SCRIPT ERROR" "$RUN/log"
LAST=$(grep -oE "^FILM [0-9.]+ end" "$RUN/log" | awk '{print $2}'); ALL=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$RUN/m.avi")
while read -r _ at who; do
  [ "$who" = end ] && continue
  FROM=$(awk "BEGIN{print $ALL - $LAST - 0.2 + $at}"); L=$(grep -oE "^ENDS $who [0-9.]+" "$RUN/log" | awk -v a="$at" '{print $3 - a}')
  ffmpeg -nostdin -v error -y -ss "$FROM" -t "$L" -i "$RUN/m.avi" -vf crop=500:230:480:155,scale=1500:690:flags=neighbor -c:v libx264 -preset slow -crf 26 -pix_fmt yuv420p -c:a aac -b:a 128k "$RUN/$who.mp4"
  echo "file '$RUN/$who.mp4'" >> "$RUN/list"
done < <(grep "^FILM " "$RUN/log")
ffmpeg -v error -y -f concat -safe 0 -i "$RUN/list" -c copy -movflags +faststart "$OUT"
ffprobe -v error -show_entries format=duration,size -of csv=p=0 "$OUT"
