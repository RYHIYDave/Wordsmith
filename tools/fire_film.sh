#!/bin/bash
# FIRE ANEW, FILMED (godot/scripts/film_swipe_true.gd fire_two, fire_fight): today and new side by side by day and in the dark, then a pack in the dark.   tools/fire_film.sh <scratch dir> <out.mp4>
# (NORUN=1: only put together again from what lies in the scratch dir)
set -e
if [ -z "$NORUN" ]; then
  [ -e godot/override.cfg ] && { echo "godot/override.cfg is there already"; exit 1; }
  trap 'rm -f godot/override.cfg' EXIT
  printf '[display]\nwindow/size/viewport_width=1266\nwindow/size/viewport_height=585\n[editor]\nmovie_writer/mjpeg_quality=1.0\n' > godot/override.cfg
  run() { timeout 900 xvfb-run -a -s "-screen 0 1280x720x24" godot --path godot --rendering-driver opengl3 --resolution 1266x585 --fixed-fps 30 --write-movie "$S/$1.avi" -- --only=swipetrue --cls=warrior --warrioranew=1 --warriormoves=1 --bossintros=0 --place=floor6 --shots="$S" --phone=1266x585 --touch=1 "${@:2}" > "$S/$1.log" 2>&1; }
  S=$1
  run day --film=firetwo & A=$!; run dark --film=firetwo --floor=floor3 --dark=1 --once=1 & B=$!; run pack --film=firefight --floor=floor3 --dark=1 & C=$!
  wait $A; wait $B; wait $C
fi
S=$1; grep -a "HALF\|SLOW\|KEEP\|DARK\|SCRIPT ERROR" "$S/day.log" "$S/dark.log" "$S/pack.log" | sed 's/.*\///' | head -30
F=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf; T="fontfile=$F:fontsize=30:fontcolor=white:borderw=4:bordercolor=0x0e0c24"; H="format=gbrp,crop=633:584:316:0:exact=1,setpts=PTS-STARTPTS"
s() { awk "BEGIN{printf \"%.4f\", $1/30}"; }
two() { # <film> <its number among the inputs>
  read -r _ _ A0 A1 < <(grep -a "^HALF 0" "$S/$1.log"); read -r _ _ B0 B1 < <(grep -a "^HALF 1" "$S/$1.log")
  [ $((A1 - A0)) = $((B1 - B0)) ] || echo "THE HALVES OF $1 ARE NOT AS LONG: $((A1 - A0)) and $((B1 - B0))" >&2
  W=$(grep -a "^SLOW" "$S/$1.log" | sort -u | awk '{printf "%sbetween(n,%d,%d)", (k++?"+":""), $2, $3}')
  echo "[$2:v]split[a$2][b$2];[a$2]trim=start_frame=$A0:end_frame=$A1,$H,drawtext=$T:text=TODAY:x=(w-tw)/2:y=14[l$2];[b$2]trim=start_frame=$B0:end_frame=$B1,$H,drawtext=$T:text=NEW:x=(w-tw)/2:y=14[r$2];[l$2][r$2]hstack=shortest=1,drawbox=x=632:y=0:w=2:h=584:color=0x0e0c24:t=fill,drawtext=$T:text='half speed':x=(w-tw)/2:y=50:enable='${W:-0}',format=yuv420p,setsar=1[v$2];[$2:a]atrim=$(s $B0):$(s $B1),asetpts=PTS-STARTPTS[s$2];"
}
read -r _ K0 K1 _ < <(grep -a "^KEEP" "$S/pack.log")
G="$(two day 0)$(two dark 1)[2:v]trim=start_frame=$K0:end_frame=$K1,setpts=PTS-STARTPTS,crop=1266:584:0:0,format=yuv420p,setsar=1[v2];[2:a]atrim=$(s $K0):$(s $K1),asetpts=PTS-STARTPTS[s2];[v0][s0][v1][s1][v2][s2]concat=n=3:v=1:a=1[v][a]"
ffmpeg -v error -y -i "$S/day.avi" -i "$S/dark.avi" -i "$S/pack.avi" -filter_complex "$G" -map "[v]" -map "[a]" -r 30 -c:v libx264 -preset medium -crf ${CRF:-24} -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart "$2"
ffprobe -v error -show_entries format=duration,size:stream=width,height,codec_name -of csv "$2"
