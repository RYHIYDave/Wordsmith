#!/usr/bin/env bash
# THE SNOW'S FIRST FLOOR WALKED WHOLE, filmed from the running game with its sound (check_walk.gd "film"), then cut out of that one run:
#   tools/snow_floor_film.sh <out.mp4> <cls>             films it whole into <out>.whole.mp4 (minutes), and says at which second what happens
#   tools/snow_floor_film.sh <out.mp4> cut "a-b" "c-d"   joins those seconds of it
set -e
cd "$(dirname "$0")/.."
OUT=$(realpath -m "$1"); WHOLE="${OUT%.mp4}.whole.mp4"; shift
if [ "$1" != cut ]; then
  RUN=$(mktemp -d)
  printf '[display]\nwindow/size/viewport_width=1266\nwindow/size/viewport_height=584\n' > "${GODOT_DIR:-godot}/override.cfg"
  trap 'rm -f "${GODOT_DIR:-godot}/override.cfg"' EXIT
  timeout 5400 xvfb-run -a -s "-screen 0 1280x720x24" godot --path "${GODOT_DIR:-godot}" --rendering-driver opengl3 --fixed-fps 30 --write-movie "$RUN/w.avi" -- \
    --only=snowwalk --snow=1 --place=battle --trial=10 --cls="$1" --walk=film --shots="$RUN" --phone=1266x585 --touch=1 > "$RUN/log" 2>&1 || true
  grep -a 'WALK\|SCRIPT ERROR' "$RUN/log" | tee "${OUT%.mp4}.log"
  at=$(grep -a 'film from frame' "$RUN/log" | grep -oE '[0-9]+$')
  ffmpeg -v error -y -ss "$(echo "$at/30" | bc -l)" -i "$RUN/w.avi" -c:v libx264 -crf 18 -preset veryfast -pix_fmt yuv420p -c:a aac -b:a 192k "$WHOLE"
  rm -rf "$RUN"
else
  shift; F=""; n=0
  for q in "$@"; do a=${q%-*}; b=${q#*-}; F+="[0:v]trim=$a:$b,setpts=PTS-STARTPTS[v$n];[0:a]atrim=$a:$b,asetpts=PTS-STARTPTS[a$n];"; n=$((n + 1)); done
  for i in $(seq 0 $((n - 1))); do F+="[v$i][a$i]"; done
  ffmpeg -v error -y -i "$WHOLE" -filter_complex "${F}concat=n=$n:v=1:a=1[v][b];[b]volume=-2dB,alimiter=limit=0.6:attack=1:release=60:level=0[a]" -map "[v]" -map "[a]" -c:v libx264 -crf "${CRF:-26}" -preset slow -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart "$OUT"
fi
