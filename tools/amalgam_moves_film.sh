#!/bin/bash
# The giant Amalgamation's moves filmed the game's own way, with its sound (check_amalgam_moves.gd): tools/amalgam_moves_film.sh <out.mp4>
# Needs its pictures baked (tools/bake_amalgam_giant.ts) and the project imported.
set -e
OUT=$(realpath -m "$1"); ROOT=$(cd "$(dirname "$0")/.." && pwd); RUN=$(mktemp -d)
cd "$ROOT/godot"
# (the film as big as the phone's picture: Godot films at the project's own size; the file is there for the run alone)
[ -e override.cfg ] && { echo "godot/override.cfg is there already"; exit 1; }
trap 'rm -f "$ROOT/godot/override.cfg"' EXIT
printf '[display]\nwindow/size/viewport_width=1266\nwindow/size/viewport_height=584\n' > override.cfg
timeout 900 xvfb-run -a godot --path . --rendering-driver opengl3 --fixed-fps 30 --write-movie "$RUN/f.avi" -- --only=amalgammoves --amalgamgiant=1 --shots="$RUN" --phone=1266x585 --touch=1 > "$RUN/log" 2>&1 || true
grep -E "AMMOVES|SCRIPT ERROR" "$RUN/log" | grep -v "AMMOVES top" || true
A=$(grep -oE "FILM FROM [0-9]+" "$RUN/log" | awk '{print $3}'); B=$(grep -oE "FILM TO [0-9]+" "$RUN/log" | awk '{print $3}')
ffmpeg -v error -y -ss "$(python3 -c "print($A/30)")" -t "$(python3 -c "print(($B-$A)/30)")" -i "$RUN/f.avi" -vf "crop=1266:584:0:0" -c:v libx264 -crf 24 -preset medium -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart "$OUT"
ffprobe -v error -show_entries format=duration,size -of csv=p=0 "$OUT"
