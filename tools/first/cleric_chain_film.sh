#!/bin/bash
# HER CHAIN, BARE, BEFORE AND NOW:  tools/first/cleric_chain_film.sh <out.mp4> <slow: 1 the game's pace, 3 a third of it> <move:from-to> ...      over: as it was; under: now; left: from the front right, right: from behind left
OUT=$1; SLOW=$2; shift 2; R=$(mktemp -d); trap 'rm -rf "$R"' EXIT; cd "$(dirname "$0")/../.." || exit 1; RUN=$(command -v bun || echo "npx tsx")
for c in "front was a" "${BACK:-backL} was b" "front now c" "${BACK:-backL} now d"; do set -- $c "$@"; $RUN tools/first/cleric_chain_film.ts "$R/$3.rgb" "$1" "$2" "$SLOW" "${@:4}" & shift 3; done; wait
I="-f rawvideo -pix_fmt rgb24 -s 200x160 -r 30 -i"; T="drawtext=fontsize=30:fontcolor=white@0.85:x=16:y=12:text"
Z="scale=800:640:flags=neighbor"
ffmpeg -nostdin -v error -y $I "$R/a.rgb" $I "$R/b.rgb" $I "$R/c.rgb" $I "$R/d.rgb" -filter_complex "[0]$Z,$T='today'[a];[1]$Z,$T='today'[b];[2]$Z,$T='new'[c];[3]$Z,$T='new'[d];[a][b]hstack[x];[c][d]hstack[y];[x][y]vstack" -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p -movflags +faststart "$OUT"
ffprobe -v error -show_entries format=duration,size -of csv=p=0 "$OUT"
