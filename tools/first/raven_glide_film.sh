#!/bin/bash
# HER BARE MOTION AS A FILM:  tools/first/raven_glide_film.sh <out.mp4> [<folder for the pictures>]   at the game's pace, then from her turn into the second sweep at a third of it
OUT=$(realpath -m "$1"); cd "$(dirname "$0")/../.." || exit 1
DIR=${2:-$(mktemp -d)}; mkdir -p "$DIR" "$(dirname "$OUT")"; rm -f "$DIR"/f*.png
for p in 0 1 2 3; do PART=$p/4 npx tsx tools/first/raven_glide_film.ts "$DIR" & done; wait
N=$(ls "$DIR"/f*.png | wc -l)
# (the third: from the turn to the blow of the second sweep)
FROM=${FROM:-38}; LONG=${LONG:-57}
ffmpeg -nostdin -v error -y -framerate 30 -i "$DIR/f%04d.png" -framerate 10 -start_number "$FROM" -t "$(awk "BEGIN{print $LONG/10}")" -i "$DIR/f%04d.png" -filter_complex "[0:v]fps=30[a];[1:v]fps=30[b];[a][b]concat=n=2:v=1,format=yuv420p" -c:v libx264 -preset slow -crf 15 -movflags +faststart "$OUT"
ffmpeg -nostdin -v error -y -framerate 10 -i "$DIR/f%04d.png" -vf "fps=30,format=yuv420p" -c:v libx264 -preset slow -crf 16 -movflags +faststart "${OUT%.mp4}_third.mp4"
echo "$N pictures"; for f in "$OUT" "${OUT%.mp4}_third.mp4"; do ffprobe -v error -show_entries format=duration,size -of csv=p=0 "$f"; done
