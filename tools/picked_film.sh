#!/usr/bin/env bash
# A MONSTER PAINTED AS HE PICKED IT, THE FILM (check_picked.gd --film=1): tools/picked_film.sh <kind> "<floors>" <out.mp4> <work folder>
# One run a floor, side by side, joined; the picture as the phone shows it, the sound the game's own.  (CUT_ONLY=1: only cut again; CLOSE=x,y: the half-size piece of the picture from there, each dot twice as large)
set -euo pipefail
kind=$1; floors=$2; out=$3; w=$(realpath -m "$4")
one() { rm -rf "$w/$1"; mkdir -p "$w/$1"; XDG_DATA_HOME="$w/data_$1" timeout 400 xvfb-run -a godot --path godot --rendering-driver opengl3 --fixed-fps 30 --write-movie "$w/$1/s.avi" -- --only=picked --film=1 --kind="$kind" --floor="$1" --placesanew=all --shots="$w/$1" --phone=1266x585 --touch=1 > "$w/$1.log" 2>&1 || true; }
[ -n "${CUT_ONLY:-}" ] || { for f in $floors; do one "$f" & done; wait; }
cut=crop=1266:584:0:0; [ -z "${CLOSE:-}" ] || cut="crop=632:292:${CLOSE/,/:},scale=1264:584:flags=neighbor"
: > "$w/list.txt"
for f in $floors; do
  a=$(sed -n "s/^FILM floor$f \([0-9]*\)/\1/p" "$w/$f.log"); b=$(sed -n 's/^FILM end \([0-9]*\)/\1/p' "$w/$f.log" | tail -1)
  ffmpeg -v error -y -framerate 30 -start_number $((a + 1)) -i "$w/$f/f%06d.jpg" -ss "$(python3 -c "print($a/30)")" -i "$w/$f/s.avi" -map 0:v -map 1:a -frames:v $((b - a - 1)) -shortest -vf "$cut" -c:v libx264 -crf 17 -preset slow -pix_fmt yuv420p -c:a aac -b:a 160k "$w/$f.mp4"
  echo "file '$w/$f.mp4'" >> "$w/list.txt"
done
ffmpeg -v error -y -f concat -safe 0 -i "$w/list.txt" -c copy -movflags +faststart "$out"
ffprobe -v error -show_entries stream=codec_type,width,height,nb_frames,duration -of csv=p=0 "$out"
