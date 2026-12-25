#!/bin/bash
# THE SWIPE FILMED (godot/scripts/film_swipe_true.gd): today's and the new side by side out of one run, then a real fight with the new.   tools/swipe_film.sh <scratch dir> <out.mp4>
set -e
[ -e godot/override.cfg ] && { echo "godot/override.cfg is there already"; exit 1; }
trap 'rm -f godot/override.cfg' EXIT
printf '[display]\nwindow/size/viewport_width=1266\nwindow/size/viewport_height=585\n[editor]\nmovie_writer/mjpeg_quality=1.0\n' > godot/override.cfg
run() { timeout 900 xvfb-run -a -s "-screen 0 1280x720x24" godot --path godot --rendering-driver opengl3 --resolution 1266x585 --fixed-fps 30 --write-movie "$1/$2.avi" -- --only=swipetrue --cls=warrior --warrioranew=1 --warriormoves=1 --film=$2 --bossintros=0 --place=floor6 --shots="$1" --phone=1266x585 --touch=1 > "$1/$2.log" 2>&1; }
run "$1" two & A=$!; run "$1" fight & B=$!; wait $A; wait $B
grep -a "FILM\|HALF\|SLOW\|KEEP\|SCRIPT ERROR" "$1/two.log" "$1/fight.log" | head -30
read -r _ _ A0 A1 < <(grep -a "^HALF 0" "$1/two.log"); read -r _ _ B0 B1 < <(grep -a "^HALF 1" "$1/two.log"); read -r _ K0 K1 _ < <(grep -a "^KEEP" "$1/fight.log")
[ $((A1 - A0)) = $((B1 - B0)) ] || echo "THE HALVES ARE NOT AS LONG: $((A1 - A0)) and $((B1 - B0))"
SLOW=$(grep -a "^SLOW" "$1/two.log" | sort -u | awk '{printf "%sbetween(n,%d,%d)", (k++?"+":""), $2, $3}')
s() { awk "BEGIN{printf \"%.4f\", $1/30}"; }
F=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf; T="fontfile=$F:fontsize=30:fontcolor=white:borderw=4:bordercolor=0x0e0c24"
H="format=gbrp,crop=633:584:316:0:exact=1,setpts=PTS-STARTPTS"
ffmpeg -v error -y -i "$1/two.avi" -i "$1/fight.avi" -filter_complex "[0:v]split[a][b];[a]trim=start_frame=$A0:end_frame=$A1,$H,drawtext=$T:text=TODAY:x=(w-tw)/2:y=14[l];[b]trim=start_frame=$B0:end_frame=$B1,$H,drawtext=$T:text=NEW:x=(w-tw)/2:y=14[r];[l][r]hstack=shortest=1,drawbox=x=632:y=0:w=2:h=584:color=0x0e0c24:t=fill,drawtext=$T:text='half speed':x=(w-tw)/2:y=50:enable='$SLOW',format=yuv420p,setsar=1[v0];[0:a]atrim=$(s $B0):$(s $B1),asetpts=PTS-STARTPTS[a0];[1:v]trim=start_frame=$K0:end_frame=$K1,setpts=PTS-STARTPTS,crop=1266:584:0:0,format=yuv420p,setsar=1[v1];[1:a]atrim=$(s $K0):$(s $K1),asetpts=PTS-STARTPTS[a1];[v0][a0][v1][a1]concat=n=2:v=1:a=1[v][a]" -map "[v]" -map "[a]" -r 30 -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart "$2"
ffprobe -v error -show_entries format=duration,size:stream=width,height,codec_name -of csv "$2"
