#!/bin/bash
# THE HEROES DRAWN LARGE, FILMED with its sound (godot/scripts/film_heroes_first.gd): one run, what lies between its pieces cut out.
#   tools/heroes_first_film.sh <scratch dir> <out.mp4>
set -e
cd "$(dirname "$0")/.."
[ -e godot/override.cfg ] && { echo "godot/override.cfg is there already"; exit 1; }
trap 'rm -f godot/override.cfg' EXIT
printf '[display]\nwindow/size/viewport_width=1266\nwindow/size/viewport_height=585\n' > godot/override.cfg
WS_LAYING=floor4v4 timeout 1500 xvfb-run -a -s "-screen 0 1280x720x24" godot --path godot --rendering-driver opengl3 --resolution 1266x585 --fixed-fps 30 --write-movie "$1/film.avi" -- --only=heroesfirst --cls=warrior --film=1 --barefilm=1 --bossintros=0 --hordes=0 --place=floor4 --shots="$1" --phone=1266x585 --touch=1 > "$1/film.log" 2>&1 || true
grep -a "FILM\|KEEP\|SCRIPT ERROR" "$1/film.log" | head -30
F=$(grep -a "^KEEP" "$1/film.log" | awk '{printf "%sbetween(t,%.3f,%.3f)", (n++?"+":""), $2/30, $3/30}')
ffmpeg -v error -y -i "$1/film.avi" -vf "select='$F',setpts=N/30/TB,crop=1266:584:0:0" -af "aselect='$F',asetpts=N/SR/TB,loudnorm=I=-17:TP=-1.5:LRA=11,aresample=48000" -r 30 -c:v libx264 -preset slow -crf 20 -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart "$2"
ffprobe -v error -show_entries format=duration,size:stream=width,height,codec_name -of csv "$2"
