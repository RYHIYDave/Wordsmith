#!/bin/bash
# The bare film of his borrowed arms (tools/first/gladiator_borrowed_film.ts), he alone and large: trident, chain, net, each from the front right, then from behind left; 29.4 s, the game's own pace.
#   tools/first/gladiator_borrowed_film.sh <out.mp4> [folder for its pictures]
set -e
D=${2:-$(mktemp -d)}; T=tools/first/gladiator_borrowed_film.ts; J=()
for w in trident chain net; do for s in front backL; do J+=("$w $s"); done; done
printf '%s\n' "${J[@]}" | xargs -P 4 -L 1 bash -c 'npx tsx '"$T"' "'"$D"'/$0_$1" $0 $1'
mkdir -p "$D/all"; n=0
for j in "${J[@]}"; do for f in "$D/${j/ /_}"/*.png; do ln -sf "$f" "$D/all/$(printf %04d $n).png"; n=$((n + 1)); done; done
ffmpeg -nostdin -v error -y -framerate 30 -i "$D/all/%04d.png" -vf scale=1860:1020:flags=neighbor,format=yuv420p -c:v libx264 -preset medium -crf 19 -movflags +faststart "$1"
ffprobe -v error -show_entries stream=width,height:format=duration,size -of default=nw=1 "$1"
