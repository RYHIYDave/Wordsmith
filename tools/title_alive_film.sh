#!/bin/bash
# THE LIVING START SCREEN, its film: tools/title_alive_film.sh <out dir>  (check_title_alive.gd, --part=film)
# Sixteen seconds of picture 1 on a phone's screen, its buttons and the title's music; CONTINUE is pressed, the wheel turns on, the town.
# Every picture is written as it is (60 a second), then joined with its sound; its loudness brought to about -17 LUFS, its peaks under -1 dB.
# TITLE_MORE: more switches for the game that is seen at its end (another town, say).
# Needs the project imported (godot --headless --path godot --import), xvfb-run and ffmpeg. Out: <out dir>/title_alive.mp4, 1266 x 584.
set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"; OUT="$(mkdir -p "$1" && cd "$1" && pwd)"; RUN="${TITLE_RUN:-$(mktemp -d)}"; mkdir -p "$RUN"; cd "$ROOT/godot"
[ -e override.cfg ] && { echo "godot/override.cfg is there already"; exit 1; }
trap 'rm -f "$ROOT/godot/override.cfg"' EXIT
printf '[display]\nwindow/size/viewport_width=1266\nwindow/size/viewport_height=585\n' > override.cfg
rm -f "$RUN"/t*.png "$RUN/t.wav"
timeout 1500 xvfb-run -a godot --path . --rendering-driver opengl3 --fixed-fps 60 --write-movie "$RUN/t.png" -- --only=titlealive --part=film --menusanew=1 --titleanew=1 --shots="$RUN" --phone=1266x585 --touch=1 ${TITLE_MORE:-} > "$RUN/log" 2>&1 || true
grep "TITLEALIVE\|SCRIPT ERROR" "$RUN/log"
A=$(sed -n 's/.*begins at picture \([0-9]*\).*/\1/p' "$RUN/log"); Z=$(sed -n 's/.*ends at picture \([0-9]*\).*/\1/p' "$RUN/log"); T=$(python3 -c "print($A/60)"); N=$((Z - A))
L=$(ffmpeg -hide_banner -ss "$T" -i "$RUN/t.wav" -af ebur128 -f null - 2>&1 | grep "I:" | tail -1 | awk '{print $2}'); G=$(python3 -c "print(round(-17-($L),1))"); echo "as it plays: $L LUFS; brought up by $G dB"
ffmpeg -v error -y -framerate 60 -start_number "$A" -i "$RUN/t%08d.png" -ss "$T" -i "$RUN/t.wav" -frames:v "$N" -vf crop=1266:584:0:0 -af "volume=${G}dB,alimiter=limit=0.84:level=false" -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart "$OUT/title_alive.mp4"
ffmpeg -hide_banner -i "$OUT/title_alive.mp4" -af ebur128=peak=true -f null - 2>&1 | grep "I:\|Peak:\|Duration" | tail -3; ls -la "$OUT/title_alive.mp4"
