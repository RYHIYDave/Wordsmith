#!/bin/bash
# The beast's bare film, twice: bare.mp4 at the game's pace, bare_slow.mp4 at a third of it.   tools/demon_beast_film.sh <folder> [how many at once] [moves: only these are painted again]
set -e
out=$1; n=${2:-4}; mkdir -p "$out"; touch "$out/all.raw"
for i in $(seq 0 $((n - 1))); do npx tsx tools/demon_beast_film.ts "$out/all.raw" "$i" "$n" $3 & done; wait
encode() { ffmpeg -v error -y -f rawvideo -pix_fmt rgb24 -s 640x360 -r "$1" -i "$out/all.raw" -vf "scale=1280:720:flags=neighbor,fps=30" -c:v libx264 -crf 18 -preset veryfast -pix_fmt yuv420p -movflags +faststart "$out/$2.mp4"; }
encode 30 bare & encode 10 bare_slow & wait
ls -la "$out"
