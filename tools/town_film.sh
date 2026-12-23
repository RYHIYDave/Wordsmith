#!/bin/bash
# THE OASIS TOWN'S FOUR ON FILM: the five parts of tools/town_film.gd, each recorded in the running town, cut to where it begins and ends, joined.
#   tools/town_film.sh <folder of f_<part>.avi and f_<part>.log> <out.mp4>
# Each part: godot --path godot --rendering-driver opengl3 --fixed-fps 30 --write-movie f_<part>.avi -- --only=oasistown --oasis=1 --place=oasis_town
#   --town=four --part=<part> --shots=<dir> --phone=1266x585 --touch=1 > f_<part>.log   (parts: imps lizards guards camel pack; with an override.cfg
#   beside project.godot that sets the viewport to 1266 x 584, or the film is cut to 960 x 540)
set -e
D=$1; L=$(mktemp)
for P in imps lizards guards camel pack; do
  A=$(grep -a "PART $P AT" "$D/f_$P.log" | grep -o '[0-9]*$'); B=$(grep -a "FILM ENDS" "$D/f_$P.log" | grep -o '[0-9]*$')
  ffmpeg -v error -y -i "$D/f_$P.avi" -vf "trim=start_frame=$((A+3)):end_frame=$B,setpts=PTS-STARTPTS" -af "atrim=start=$(echo "scale=4;($A+3)/30" | bc):end=$(echo "scale=4;$B/30" | bc),asetpts=PTS-STARTPTS,afade=t=in:d=0.05" -c:v libx264 -preset veryfast -crf 21 -pix_fmt yuv420p -c:a aac -b:a 160k "$D/c_$P.mp4" &
  echo "file '$D/c_$P.mp4'" >> "$L"
done
wait
ffmpeg -v error -y -f concat -safe 0 -i "$L" -c copy -movflags +faststart "$2"
ffprobe -v error -show_entries format=duration,size -of default=nw=1 "$2"
