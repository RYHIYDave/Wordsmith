#!/bin/bash
# THE WAY TO THE TROLL CHIEFTAIN WALKED, A FILM OF IT: tools/troll_way_film.sh <run dir> <out.mp4> [the check's own words, --what=walk ...]
# (godot/scripts/check_troll_way.gd says in its log with which picture the film begins and ends; its sound brought to -17 LUFS, its peaks under -1 dB)
set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"; RUN="$1"; OUT="$2"; shift 2
mkdir -p "$RUN"; cd "$ROOT/godot"
trap 'rm -f "$ROOT/godot/override.cfg"' EXIT
printf '[display]\nwindow/size/viewport_width=1266\nwindow/size/viewport_height=584\n[editor]\nmovie_writer/mjpeg_quality=0.96\n' > override.cfg
timeout 1500 xvfb-run -a godot --path . --rendering-driver opengl3 --fixed-fps 60 --write-movie "$RUN/f.avi" -- --only=trollway --chiefjungle=1 --shots="$RUN" --phone=1266x585 --touch=1 --barefilm=1 "${@:---what=walk}" > "$RUN/log" 2>&1 || true
A=$(grep -a -o "begins with picture [0-9]*" "$RUN/log" | grep -o "[0-9]*$"); B=$(grep -a -o "ends with picture [0-9]*" "$RUN/log" | grep -o "[0-9]*$")
T="-ss $(python3 -c "print($A/60)") -t $(python3 -c "print(($B-$A)/60)")"
I=$(ffmpeg -hide_banner $T -i "$RUN/f.avi" -af ebur128 -vn -f null - 2>&1 | grep "I:" | tail -1 | grep -o "\-[0-9.]*")
G=$(python3 -c "print(-17-($I))")
ffmpeg -v error -y $T -i "$RUN/f.avi" -vf "crop=1266:584:0:0,fps=30" -af "volume=${G}dB,alimiter=limit=0.80:level=false" -c:v libx264 -crf "${CRF:-31}" -preset slow -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart "$OUT"
ffmpeg -hide_banner -i "$OUT" -af ebur128=peak=true -vn -f null - 2>&1 | grep "I:\|Peak:" | tail -2
ls -la "$OUT"
