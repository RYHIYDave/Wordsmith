#!/bin/bash
# The Warped Wordsmith's entrance filmed with its sound (check_ws_intro.gd): tools/ws_intro_film.sh <out.mp4> [more game flags: --cls=ranger --wsword=lightning]
# Two runs of the same, side by side: one for the pictures in the phone's own shape, one for the sound (Godot's --write-movie). KEEP=<dir>: the pictures kept there.
set -e
OUT=$(realpath -m "$1"); shift
cd "$(dirname "$0")/../godot"
RUN=$(mktemp -d); mkdir -p "$RUN/p" "$RUN/s"
go() { local d=$1; shift; timeout 110 xvfb-run -a godot --path . --rendering-driver opengl3 --fixed-fps 30 "$@" --phone=1266x585 --touch=1 --only=wsintro --wsintro=1 --herobaroff=1 --wsrun=film --shots="$d" > "$d/log" 2>&1 || true; }
go "$RUN/p" -- --wsframes=1 "$@" &
go "$RUN/s" --write-movie "$RUN/f.avi" -- "$@" &
wait
grep -hE "SCRIPT ERROR|WSINTRO:" "$RUN/p/log" "$RUN/s/log" || true
A=$(grep -oE "FILM FROM [0-9]+" "$RUN/s/log" | grep -oE "[0-9]+"); B=$(grep -oE "FILM TO [0-9]+" "$RUN/s/log" | grep -oE "[0-9]+")
S=$(python3 -c "print($A/30)"); L=$(python3 -c "print(($B-$A)/30)")
ffmpeg -y -loglevel error -framerate 30 -i "$RUN/p/f_%04d.jpg" -ss "$S" -i "$RUN/f.avi" -t "$L" -map 0:v -map 1:a -vf "crop=trunc(iw/2)*2:trunc(ih/2)*2" -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac -b:a 160k "$OUT"
if [ -n "$KEEP" ]; then rm -rf "$KEEP"; mkdir -p "$KEEP"; mv "$RUN"/p/f_*.jpg "$KEEP"; fi
rm -rf "$RUN"
ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames:format=duration,size -of csv=p=0 "$OUT"
