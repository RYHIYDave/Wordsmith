#!/bin/bash
# THE BRAWLER'S WHOLE FILM (godot/scripts/first/film_brawler.gd), and a still of each of his moves as it lands:  tools/first/brawler_whole.sh <scratch dir> <out dir> [floor] [x,y] [cut]
#   cut: only cut the run that is there already in <scratch dir>, film nothing.
RUN=$(realpath -m "$1"); OUT=$(realpath -m "$2"); FLOOR=${3:-floor9}; SPOT=${4:-27.5,93.5}; export LAYING=${LAYING:-floor9}; ROOT=$(realpath "$(dirname "$0")/../.."); G="$ROOT/godot"; mkdir -p "$RUN" "$OUT/stills"
if [ -z "$5" ]; then
  [ -e "$G/override.cfg" ] && { echo "override.cfg is there already"; exit 1; }
  trap 'rm -f "$G/override.cfg"' EXIT
  printf '[display]\nwindow/size/viewport_width=1266\nwindow/size/viewport_height=584\n' > "$G/override.cfg"
  MOVIE="$RUN/film.avi" "$ROOT/tools/first/game.sh" "$RUN/run" "${MOST:-420}" --only=firstfilmown --of=brawler --heroesfirst=1 --hordes=0 --bossintros=0 --floor="$FLOOR" --spot="$SPOT" > "$RUN/said" 2>&1
fi
grep -E "FILM|ERROR" "$RUN/said"; L="$RUN/run/log"
ALL=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$RUN/film.avi"); FROM=$(grep -oE "^FILM [0-9.]+ brawler" "$L" | awk '{print $2}'); LAST=$(grep -oE "^FILM [0-9.]+ end" "$L" | awk '{print $2}')
[ -z "$LAST" ] && { echo "not filmed to its end"; exit 1; }
B=$(awk "BEGIN{print $ALL - 0.2 - $LAST + $FROM + 0.034}")
ffmpeg -nostdin -v error -y -ss "$B" -t "$(awk "BEGIN{print $LAST - $FROM - 0.07}")" -i "$RUN/film.avi" -vf crop=1266:584:0:0 -r 30 -c:v libx264 -preset slow -crf "${CRF:-28}" -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart "$OUT/whole.mp4"
rm -f "$OUT"/stills/*
grep -oE "^STILL [0-9.]+ [A-Za-z0-9_]+" "$L" | while read -r _ t w; do ffmpeg -nostdin -v error -y -ss "$(awk "BEGIN{print $B + $t - $FROM + 0.034}")" -i "$RUN/film.avi" -frames:v 1 -vf crop=1266:584:0:0 -q:v 3 "$OUT/stills/$w.jpg"; done
ffprobe -v error -show_entries stream=codec_type,width,height,r_frame_rate:format=duration,size -of default=nw=1 "$OUT/whole.mp4"; ls "$OUT/stills"
