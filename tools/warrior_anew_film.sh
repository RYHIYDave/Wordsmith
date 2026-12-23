#!/bin/bash
# THE WARRIOR PAINTED ANEW, FILMED with its sound (check_warrior_anew.gd _film): a fight on floor 6, one moment today beside new, a fight on floor 8.
#   tools/warrior_anew_film.sh <scratch dir> <out.mp4>
set -e
timeout 900 xvfb-run -a godot --path godot --rendering-driver opengl3 --resolution 1266x585 --fixed-fps 30 --write-movie "$1/film.avi" -- --only=warrioranew --cls=warrior --warrioranew=1 --film=1 --shots="$1" --phone=1266x585 --touch=1 > "$1/film.log" 2>&1
grep -a "FILM\|WARRIORANEW\|SCRIPT ERROR" "$1/film.log" | head -20
ffmpeg -v error -y -i "$1/film.avi" -vf "crop=1266:584:0:0" -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart "$2"
ffprobe -v error -show_entries format=duration,size:stream=width,height,codec_name -of csv "$2"
