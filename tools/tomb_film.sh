#!/bin/bash
# THE PYRAMID'S FIVE, THEIR FILM PUT TOGETHER: tools/tomb_film.sh <dir with <act>.avi and <act>.log of check_tombmoves.gd> <out.mp4>
# Each act's takes (the lines TAKE <first frame> <last frame>) cut out of its film and set one after the other. A scene filmed again by itself
# (--takes=<n>, kept as <act>_<n>.avi and .log) stands in for its two takes in the act's own film.
set -e
D=$1; OUT=$2; W=$(mktemp -d)
i=100
for a in mummies swarm cobra priest guardian walls; do
  n=0
  while read -r _ from to _; do
    i=$((i+1)); s=$((n/2)); f=$D/$a
    if [ -f "$D/${a}_$s.avi" ]; then f=$D/${a}_$s; read -r _ from to _ < <(grep -a "^TAKE" "$f.log" | sed -n $((n%2+1))p); fi
    n=$((n+1))
    echo "$(echo "scale=4; $from/30" | bc) $f.avi $((to-from)) $W/$i.mp4"
  done < <(grep -a "^TAKE" "$D/$a.log")
done > "$W/list"
xargs -P4 -L1 bash -c 'ffmpeg -v error -y -ss "$0" -i "$1" -frames:v "$2" -an -c:v libx264 -threads 2 -crf 30 -preset medium -tune animation -pix_fmt yuv420p "$3" < /dev/null' < "$W/list"
for f in "$W"/*.mp4; do echo "file '$f'"; done > "$W/join"
ffmpeg -v error -y -f concat -safe 0 -i "$W/join" -c copy -movflags +faststart "$OUT"
rm -r "$W"
ffprobe -v error -show_entries stream=width,height,duration -of csv=p=0 "$OUT"
