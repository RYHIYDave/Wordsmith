#!/usr/bin/env bash
# THE DRUMMER'S FIGHT, filmed from the running game with its sound (check_drummer_fight.gd "film"), then cut:
#   tools/drummer_fight_film.sh <out.mp4> <cls>             films it whole into <out>.whole.mp4 (minutes)
#   tools/drummer_fight_film.sh <out.mp4> cut "a-b" "c-d"   joins those seconds of it
set -e
cd "$(dirname "$0")/.."
OUT=$(realpath -m "$1"); WHOLE="${OUT%.mp4}.whole.mp4"; shift
if [ "$1" != cut ]; then
  RUN=$(mktemp -d)
  printf '[display]\nwindow/size/viewport_width=1266\nwindow/size/viewport_height=584\n' > godot/override.cfg
  trap 'rm -f godot/override.cfg' EXIT
  timeout 5400 xvfb-run -a -s "-screen 0 1280x720x24" godot --path godot --rendering-driver opengl3 --fixed-fps 30 --write-movie "$RUN/w.avi" -- \
    --only=drummerfight --snow=1 --place=battle --trial=10 --cls="$1" --drummer=film --shots="$RUN" --phone=1266x585 --touch=1 > "$RUN/log" 2>&1 || true
  grep -a 'DRUMMER\|SCRIPT ERROR' "$RUN/log"
  at=$(grep -a 'film from frame' "$RUN/log" | grep -oE '[0-9]+$')
  ffmpeg -v error -y -ss "$(echo "$at/30" | bc -l)" -i "$RUN/w.avi" -c:v libx264 -crf 20 -preset veryfast -pix_fmt yuv420p -c:a aac -b:a 192k "$WHOLE"
  rm -rf "$RUN"
else
  shift; F=""; n=0
  for q in "$@"; do a=${q%-*}; b=${q#*-}; F+="[0:v]trim=$a:$b,setpts=PTS-STARTPTS[v$n];[0:a]atrim=$a:$b,asetpts=PTS-STARTPTS[a$n];"; n=$((n + 1)); done
  for i in $(seq 0 $((n - 1))); do F+="[v$i][a$i]"; done
  ffmpeg -v error -y -i "$WHOLE" -filter_complex "${F}concat=n=$n:v=1:a=1[v][b];[b]volume=-2dB,alimiter=limit=0.5:attack=1:release=60:level=0[a]" -map "[v]" -map "[a]" -c:v libx264 -crf "${CRF:-26}" -preset slow -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart "$OUT"
fi
