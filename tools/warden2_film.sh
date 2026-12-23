#!/bin/bash
# THE WARDEN DRAWN ANEW, FILMED IN HIS HALL by his fight's own rules (godot/scripts/check_warden2_film.gd), at the phone's size, with the
# game's own sound:   tools/warden2_film.sh <out.mp4> [a folder to keep the frames in]
# ONLY=warden2fight: a whole fight instead (check_warden2_fight.gd); REDRAW=0: the old one's.
set -e
OUT=$(realpath -m "$1"); RUN=${2:-$(mktemp -d)}
ROOT=$(cd "$(dirname "$0")/.." && pwd)
mkdir -p "$RUN"; rm -f "$RUN"/f*.png
WS_LAYING=floor1v4 timeout 900 xvfb-run -a godot --path "$ROOT/godot" --rendering-driver opengl3 --fixed-fps 30 --write-movie "$RUN/w.avi" -- \
  --only=${ONLY:-warden2film} --wardenredraw=${REDRAW:-1} --shots="$RUN" --phone=1266x585 --touch=1 > "$RUN/film.log" 2>&1 || true
grep -aE "WARDEN2FI|SCRIPT ERROR" "$RUN/film.log"
PAT="$RUN/f%05d.png"; [ -e "$RUN/f00000.png" ] || PAT="$RUN/f%04d.png"
BEGIN=$(grep -aoE "BEGIN [0-9]+" "$RUN/film.log" | grep -oE "[0-9]+")
ffmpeg -y -v error -framerate 30 -i "$PAT" -ss "$(python3 -c "print($BEGIN/30)")" -i "$RUN/w.avi" -map 0:v -map 1:a \
  -vf "crop=1266:584:0:0" -c:v libx264 -pix_fmt yuv420p -crf 19 -c:a aac -b:a 128k -shortest "$OUT"
ffprobe -v error -select_streams v -show_entries stream=width,height,nb_frames,duration -of csv "$OUT"
