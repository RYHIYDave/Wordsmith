#!/bin/bash
# THE GLADIATOR, WHOLE (godot/scripts/first/film_gladiator.gd): one film, 1266 x 584, thirty a second, with its sound.   tools/first/gladiator_film.sh <out.mp4> [more game flags]
#   RUN=<folder>: what it writes besides (its log, sounds.json, the stills with --stills=1)   FLOOR=  LAYING=  CRF=
OUT=$(realpath -m "$1"); shift; RUN=$(realpath -m "${RUN:-$(mktemp -d)}"); mkdir -p "$RUN"; ROOT=$(realpath "$(dirname "$0")/../.."); G="$ROOT/godot"
[ -e "$G/override.cfg" ] && { echo "override.cfg is there already"; exit 1; }
trap 'rm -f "$G/override.cfg"' EXIT
printf '[display]\nwindow/size/viewport_width=1266\nwindow/size/viewport_height=584\n' > "$G/override.cfg"
MOVIE="$RUN/film.avi" "$ROOT/tools/first/game.sh" "$RUN" "${MOST:-560}" --only=gladwhole --of=gladiator --heroesfirst=1 --hordes=0 --bossintros=0 --floor="${FLOOR:-floor4}" "$@"
ALL=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$RUN/film.avi")
F=$(grep -oE "^FILM [0-9.]+ begins" "$RUN/log" | awk '{print $2}'); L=$(grep -oE "^FILM [0-9.]+ ends" "$RUN/log" | awk '{print $2}')
[ -z "$L" ] && { echo "not filmed to its end"; tail -5 "$RUN/log"; exit 1; }
ffmpeg -nostdin -v error -y -ss "$(awk "BEGIN{print $ALL - 0.2 - ($L - $F) + 0.034}")" -t "$(awk "BEGIN{print $L - $F - 0.07}")" -i "$RUN/film.avi" -vf crop=1266:584:0:0 -r 30 -c:v libx264 -preset slow -crf "${CRF:-20}" -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart "$OUT"
rm -f "$RUN/film.avi"
ffprobe -v error -show_entries stream=codec_type,width,height,r_frame_rate:format=duration,size -of default=nw=1 "$OUT"
