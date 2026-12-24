#!/bin/bash
# The Moth anew, her film: her entrance, a played fight, her death, ONE run, the phone's whole picture, with sound.
#   tools/moth_anew_film.sh <out.mp4> [game flags more, e.g. --placesanew=20]        (needs the project imported)
OUT=$(realpath -m "$1"); shift; cd "$(dirname "$0")/.."; RUN=${RUN:-$(mktemp -d)}; mkdir -p "$RUN/f"
timeout 2400 xvfb-run -a godot --path godot --rendering-driver opengl3 --fixed-fps 30 --write-movie "$RUN/s.avi" -- --only=mothanew --what=fight --mothanew=1 --mothintro=1 --bossintros=1 \
  --secs=66 --jumps=1 --frames="$RUN/f" --shots="$RUN" --phone=1266x585 --touch=1 "$@" > "$RUN/log.txt" 2>&1
A=$(ls "$RUN/f" | head -1 | tr -dc 0-9 | sed 's/^0*//'); FROM=$((A + ${SKIP:-10}))
ffmpeg -v error -y -framerate 30 -start_number $FROM -i "$RUN/f/f_%05d.jpg" -ss "$(python3 -c "print($FROM/30)")" -i "$RUN/s.avi" -map 0:v -map 1:a -vf "crop=1266:584:0:0" -c:v libx264 -crf ${CRF:-23} -preset slow -pix_fmt yuv420p \
  -c:a aac -b:a 128k -shortest -movflags +faststart "$OUT" && ffprobe -v error -show_entries stream=codec_type,width,height,duration -of csv "$OUT"
echo "run kept in $RUN"
