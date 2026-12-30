#!/bin/bash
# THE CRIER'S HORN, HIS BELL AND THE HERO FAR FROM HIM, one film with sound (check_crier_notes.gd _film): tools/crier_notes_film.sh <out.mp4> <folder of hero_<cls>_1_<level>.json> [CLS=warrior]
OUT=$(realpath -m "$1"); HEROES=$(realpath -m "$2"); cd "$(dirname "$0")/../godot"; RUN=${RUN:-$(mktemp -d)}; mkdir -p "$RUN" "$(dirname "$OUT")"
[ -e override.cfg ] && { echo "override.cfg is there already"; exit 1; }; trap 'rm -f override.cfg' EXIT
printf '[display]\nwindow/size/viewport_width=1266\nwindow/size/viewport_height=584\n[editor]\nmovie_writer/mjpeg_quality=0.93\n' > override.cfg
XDG_DATA_HOME="$RUN/data" WS_REAL=1 timeout 1500 xvfb-run -a godot --path . --rendering-driver opengl3 --resolution 1266x585 --fixed-fps 30 --write-movie "$RUN/f.avi" -- --only=criernotes --what=film --barefilm=1 --cls=${CLS:-warrior} --levels=10 --heroes="$HEROES" --shots="$RUN" --phone=1266x585 --touch=1 > "$RUN/run.log" 2>&1
A=$(sed -n 's/^NOTES FILM from \([0-9]*\).*/\1/p' "$RUN/run.log"); B=$(sed -n 's/^NOTES FILM to \([0-9]*\).*/\1/p' "$RUN/run.log")
ffmpeg -v error -y -ss "$(python3 -c "print($A/30)")" -t "$(python3 -c "print(($B-$A)/30)")" -i "$RUN/f.avi" -vf "scale=1266:584:flags=neighbor" -c:v libx264 -preset slow -crf ${CRF:-23} -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart "$OUT"
ffprobe -v error -show_entries format=duration,size -show_entries stream=width,height -of csv "$OUT"; grep "SCRIPT ERROR" -A3 "$RUN/run.log" | head -8; grep -c "WRONG" "$RUN/run.log"; echo "run kept in $RUN"
