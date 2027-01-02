#!/bin/bash
# The bare film of tools/first/gladiator_crowd_film.ts: painted by four at once, twice as large, thirty a second.   tools/first/gladiator_crowd_film.sh <out.mp4>
set -e
D=$(mktemp -d); for i in 0 1 2 3; do npx tsx tools/first/gladiator_crowd_film.ts "$D" $i 4 & done; wait
ffmpeg -nostdin -v error -y -framerate 30 -i "$D/%04d.png" -vf "scale=1266:584:flags=neighbor,format=yuv420p" -c:v libx264 -preset slow -crf 20 -movflags +faststart "$1"
ffprobe -v error -show_entries stream=width,height,r_frame_rate:format=duration,size -of default=nw=1 "$1"; echo "its pictures: $D"
