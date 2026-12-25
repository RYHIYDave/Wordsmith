#!/bin/bash
# THE WARRIOR, TODAY AND NEW, SIDE BY SIDE (godot/scripts/film_warrior_two.gd): one run, its two halves laid beside each other.   tools/warrior_two_film.sh <scratch dir> <out.mp4>
set -e
[ -e godot/override.cfg ] && { echo "godot/override.cfg is there already"; exit 1; }
trap 'rm -f godot/override.cfg' EXIT
printf '[display]\nwindow/size/viewport_width=1266\nwindow/size/viewport_height=585\n[editor]\nmovie_writer/mjpeg_quality=1.0\n' > godot/override.cfg
timeout 900 xvfb-run -a -s "-screen 0 1280x720x24" godot --path godot --rendering-driver opengl3 --resolution 1266x585 --fixed-fps 30 --write-movie "$1/two.avi" -- --only=warriormoves --cls=warrior --warrioranew=1 --film=2 --place=floor6 --shots="$1" --phone=1266x585 --touch=1 > "$1/two.log" 2>&1
grep -a "FILM\|HALF\|SLOW\|SCRIPT ERROR" "$1/two.log"
read -r _ _ A0 A1 < <(grep -a "^HALF 0" "$1/two.log"); read -r _ _ B0 B1 < <(grep -a "^HALF 1" "$1/two.log")
[ $((A1 - A0)) = $((B1 - B0)) ] || echo "THE HALVES ARE NOT AS LONG: $((A1 - A0)) and $((B1 - B0))"
SLOW=$(grep -a "^SLOW" "$1/two.log" | sort -u | awk '{printf "%sbetween(n,%d,%d)", (k++?"+":""), $2, $3}')
F=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf; T="fontfile=$F:fontsize=30:fontcolor=white:borderw=4:bordercolor=0x0e0c24"
H="format=gbrp,crop=633:584:316:0:exact=1,setpts=PTS-STARTPTS"
ffmpeg -v error -y -i "$1/two.avi" -filter_complex "[0:v]split[a][b];[a]trim=start_frame=$A0:end_frame=$A1,$H,drawtext=$T:text=TODAY:x=(w-tw)/2:y=14[l];[b]trim=start_frame=$B0:end_frame=$B1,$H,drawtext=$T:text=NEW:x=(w-tw)/2:y=14[r];[l][r]hstack=shortest=1,drawbox=x=632:y=0:w=2:h=584:color=0x0e0c24:t=fill,drawtext=$T:text='half speed':x=(w-tw)/2:y=h-48:enable='$SLOW'[v]" -map "[v]" -an -r 30 -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -movflags +faststart "$2"
ffprobe -v error -show_entries format=duration,size:stream=width,height -of csv "$2"
