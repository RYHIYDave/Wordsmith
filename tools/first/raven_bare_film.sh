#!/bin/bash
# HER WHOLE BARE FILM:  tools/first/raven_bare_film.sh <out.mp4> [<folder for the pictures>]
OUT=$(realpath -m "$1"); cd "$(dirname "$0")/../.." || exit 1
DIR=${2:-$(mktemp -d)}; mkdir -p "$DIR" "$(dirname "$OUT")"; rm -f "$DIR"/f*.png
for p in 0 1 2 3; do PART=$p/4 npx tsx tools/first/raven_bare_film.ts "$DIR" & done; wait
ffmpeg -nostdin -v error -y -framerate 30 -i "$DIR/f%04d.png" -vf scale=iw*3:ih*3:flags=neighbor,pad=1280:720:1:0:0x58566a,format=yuv420p -c:v libx264 -preset medium -crf 17 -movflags +faststart "$OUT"
ffprobe -v error -show_entries format=duration,size -of csv=p=0 "$OUT"
