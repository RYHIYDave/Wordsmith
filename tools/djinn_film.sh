#!/usr/bin/env bash
# THE FIRE DJINN'S FILM, in the game with its sound: tools/djinn_film.sh <out.mp4>   (check_djinn_film.gd; 1266 x 584)
set -e
OUT=$(realpath -m "$1"); ROOT=$(cd "$(dirname "$0")/.." && pwd); RUN=$(mktemp -d)
cd "$ROOT"
timeout 1800 xvfb-run -a godot --path godot --rendering-driver opengl3 --fixed-fps 30 --write-movie "$RUN/f.avi" -- \
  --only=djinn --fight=${KIND:-careful} --cls=${CLS:-warrior} --seed=${SEED:-1} --film=1 --desert=1 --place=${LAY:-town} --shots="$RUN" --phone=1266x585 --touch=1 > "$RUN/log" 2>&1 || true
grep -E "^DJINN|SCRIPT ERROR|SHADER ERROR" "$RUN/log" | sort | uniq -c | sort -k5n | head -40
FROM=$(grep -oE "FILM FROM [0-9]+" "$RUN/log" | grep -oE "[0-9]+$"); TO=$(grep -oE "FILM TO [0-9]+" "$RUN/log" | grep -oE "[0-9]+$")
N=$(ls "$RUN/film" | head -1 | tr -dc 0-9)
ffmpeg -v error -y -framerate 30 -start_number "$FROM" -i "$RUN/film/f%06d.jpg" -ss "$(python3 -c "print($FROM/30)")" -t "$(python3 -c "print(($TO-$FROM)/30)")" -i "$RUN/f.avi" -map 0:v -map 1:a \
  -vf "crop=1266:584:0:0" -c:v libx264 -crf 33 -preset slow -pix_fmt yuv420p -c:a aac -b:a 128k -shortest -movflags +faststart "$OUT"
ls -la "$OUT"; echo "run kept in $RUN"
