#!/bin/bash
# THE PYRAMID'S FIVE, THEIR FILM PUT TOGETHER: tools/tomb_film.sh <dir with <act>.avi and <act>.log of check_tombmoves.gd> <out.mp4>
# Each act's takes (the lines TAKE <first frame> <last frame>) cut out of its film and set one after the other.
set -e
D=$1; OUT=$2; L=$(mktemp)
for a in mummies swarm cobra priest guardian walls; do
  n=0
  while read -r _ from to _; do
    n=$((n+1)); o="$D/cut_${a}_$(printf %02d $n).mp4"
    ffmpeg -v error -y -ss "$(echo "scale=4; $from/30" | bc)" -i "$D/$a.avi" -frames:v $((to-from)) -an -c:v libx264 -crf 23 -preset medium -pix_fmt yuv420p "$o" < /dev/null
    echo "file '$o'" >> "$L"
  done < <(grep -a "^TAKE" "$D/$a.log")
done
ffmpeg -v error -y -f concat -safe 0 -i "$L" -c copy -movflags +faststart "$OUT"
rm "$L"
ffprobe -v error -show_entries stream=width,height,duration -of csv=p=0 "$OUT"
