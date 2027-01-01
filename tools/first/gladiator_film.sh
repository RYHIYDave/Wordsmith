#!/bin/bash
# THE GLADIATOR, WHOLE (godot/scripts/first/film_gladiator.gd): one film, 1266 x 584, thirty a second, with its sound.   tools/first/gladiator_film.sh <out.mp4> [more game flags]
# Its four parts (each move alone with either way, then the crowd with either way) are played side by side, each in a game of its own, and joined with nothing between them.
#   RUN=<folder>: what it writes besides (a folder a part: log, sounds.json, the stills with --stills=1)   FLOOR=  LAYING=  CRF=   ONLY="shield,two crowd": those parts alone
OUT=$(realpath -m "$1"); shift; RUN=$(realpath -m "${RUN:-$(mktemp -d)}"); mkdir -p "$RUN"; ROOT=$(realpath "$(dirname "$0")/../.."); G="$ROOT/godot"
[ -e "$G/override.cfg" ] && { echo "override.cfg is there already"; exit 1; }
trap 'rm -f "$G/override.cfg"' EXIT
printf '[display]\nwindow/size/viewport_width=1266\nwindow/size/viewport_height=584\n' > "$G/override.cfg"
IFS=, read -ra PARTS <<< "${ONLY:-shield,two,shield crowd,two crowd}"
part() { local p="$1" d="$RUN/${1// /_}"; shift; rm -rf "$d"; mkdir -p "$d"
  LAYING="${LAYING:-floor9}" MOVIE="$d/film.avi" "$ROOT/tools/first/game.sh" "$d" "${MOST:-300}" --only=gladwhole --of=gladiator --heroesfirst=1 --hordes=0 --bossintros=0 --floor="${FLOOR:-floor9}" --spot=27.5,93.5 "--part=$p" "$@" > "$d/out" 2>&1
  local all f l; all=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$d/film.avi"); f=$(grep -m1 "^FILM" "$d/log" | awk '{print $2}'); l=$(grep -oE "^FILM [0-9.]+ ends" "$d/log" | awk '{print $2}')
  [ -z "$l" ] && { echo "$p: not filmed to its end"; tail -5 "$d/log"; return 1; }
  ffmpeg -nostdin -v error -y -ss "$(awk "BEGIN{print $all - 0.2 - ($l - $f) + 0.034}")" -t "$(awk "BEGIN{print $l - $f - 0.07}")" -i "$d/film.avi" -vf crop=1266:584:0:0 -r 30 -c:v libx264 -preset ultrafast -qp 0 -c:a pcm_s16le -ar 44100 "$d/part.mkv" && rm -f "$d/film.avi"; }
for p in "${PARTS[@]}"; do part "$p" "$@" & done; wait
: > "$RUN/list"; for p in "${PARTS[@]}"; do [ -e "$RUN/${p// /_}/part.mkv" ] || exit 1; echo "file '$RUN/${p// /_}/part.mkv'" >> "$RUN/list"; done
ffmpeg -nostdin -v error -y -f concat -safe 0 -i "$RUN/list" -r 30 -c:v libx264 -preset slow -crf "${CRF:-27}" -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart "$OUT"
ffprobe -v error -show_entries stream=codec_type,width,height,r_frame_rate:format=duration,size -of default=nw=1 "$OUT"
