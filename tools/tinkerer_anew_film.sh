#!/bin/bash
# THE TINKERER PAINTED ANEW, FILMED with its sound (check_tinkerer_anew.gd film): a dark floor, a light one, its boss. She has her turrets on.
#   tools/tinkerer_anew_film.sh <scratch dir> <out.mp4>
set -e
# (the movie writer takes the size of its pictures from the project's own window, 960 x 540: the phone's in its place while the film is made)
[ -e godot/override.cfg ] && { echo "godot/override.cfg is there already"; exit 1; }
trap 'rm -f godot/override.cfg' EXIT
printf '[display]\nwindow/size/viewport_width=1266\nwindow/size/viewport_height=585\n' > godot/override.cfg
timeout 900 xvfb-run -a -s "-screen 0 1280x720x24" godot --path godot --rendering-driver opengl3 --resolution 1266x585 --fixed-fps 30 --write-movie "$1/film.avi" -- --only=tinkereranew --cls=tinkerer --tinkereranew=1 --tinkturrets=1 --film=1 --shots="$1" --phone=1266x585 --touch=1 > "$1/film.log" 2>&1
grep -a "FILM\|TINKERERANEW\|SCRIPT ERROR" "$1/film.log" | head -20
ffmpeg -v error -y -i "$1/film.avi" -vf "crop=1266:584:0:0" -c:v libx264 -preset slow -crf 25 -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart "$2"
ffprobe -v error -show_entries format=duration,size:stream=width,height,codec_name -of csv "$2"
