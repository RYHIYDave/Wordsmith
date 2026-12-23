#!/bin/bash
# THE RANGER PAINTED ANEW, FILMED with its sound (check_ranger_anew.gd film): a fight on floor 6, one moment today beside new, a fight on
# floor 8.   tools/ranger_anew_film.sh <scratch dir> <out.mp4>
set -e
# (the movie writer takes the project's own size, 960 x 540: for this run the phone's)
trap 'rm -f godot/override.cfg' EXIT
printf '[display]\nwindow/size/viewport_width=1266\nwindow/size/viewport_height=584\n' > godot/override.cfg
timeout 900 xvfb-run -a godot --path godot --rendering-driver opengl3 --resolution 1266x585 --fixed-fps 30 --write-movie "$1/film.avi" -- --only=rangeranew --cls=ranger --rangeranew=1 --film=1 --shots="$1" --phone=1266x585 --touch=1 > "$1/film.log" 2>&1
grep -a "FILM\|RANGERANEW\|SCRIPT ERROR" "$1/film.log" | head -20
ffmpeg -v error -y -i "$1/film.avi" -vf "crop=1266:584:0:0" -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart "$2"
ffprobe -v error -show_entries format=duration,size:stream=width,height,codec_name -of csv "$2"
