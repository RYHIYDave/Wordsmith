#!/bin/bash
# MELDS FOR THE OWNER (godot/scripts/film_every_hero.gd owner): three foes who stand apart and do nothing, no numbers, no life bars, one tap, one hold and one swipe each, the name large at the lower edge.
#   tools/owner_film.sh <scratch dir> <out.mp4> <rows file>      (a row: <name> <hero> <seconds a word> <words> <floor: 6 pale, 3 dark> [weapon]; NORUN=1, ONLY="a b", CRF=)
set -e
S=$1; ROWS=$(cat "$3")
if [ -z "$NORUN" ]; then
  [ -e godot/override.cfg ] && { echo "godot/override.cfg is there already"; exit 1; }
  trap 'rm -f godot/override.cfg' EXIT
  printf '[display]\nwindow/size/viewport_width=1266\nwindow/size/viewport_height=585\n[editor]\nmovie_writer/mjpeg_quality=1.0\n' > godot/override.cfg
  n=0
  while read -r name cls secs words fl arm; do
    [ -n "$ONLY" ] && [[ " $ONLY " != *" $name "* ]] && continue
    X="--floor=floor$fl --secs=$secs"; [ "$fl" = 3 ] && X="$X --dark=1"; [ -n "$arm" ] && X="$X --arms=$arm"
    timeout 900 xvfb-run -a -s "-screen 0 1280x720x24" godot --path godot --rendering-driver opengl3 --resolution 1266x585 --fixed-fps 30 --write-movie "$S/$name.avi" -- --only=swipetrue --film=owner --cls=$cls --demonhero=1 --warrioranew=1 --warriormoves=1 --bossintros=0 --place=floor6 --words=$words $X --shots="$S" --phone=1266x585 --touch=1 > "$S/$name.log" 2>&1 < /dev/null &
    n=$((n + 1)); [ $((n % 4)) = 0 ] && wait
  done <<< "$ROWS"
  wait
fi
F=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf; s() { awk "BEGIN{printf \"%.4f\", $1/30}"; }
IN=(); G=""; L=""; n=0; f=0
while read -r name cls secs words fl arm; do
  grep -a "SCRIPT ERROR" "$S/$name.log" | sort | uniq -c | head -3
  IN+=(-i "$S/$name.avi")
  for w in ${words//,/ }; do
    read -r _ _ _ A B < <(grep -a "^SEG 1 $w " "$S/$name.log")
    N=$(cd tools && python3 -c "import materials_table as m; print(m.TEXT['$w']['name'].upper())")
    G+="[$f:v]trim=start_frame=$A:end_frame=$B,setpts=PTS-STARTPTS,crop=1266:584:0:0,drawtext=fontfile=$F:fontcolor=white:borderw=5:bordercolor=0x0e0c24:fontsize=46:text='$N':x=(w-tw)/2:y=h-72,format=yuv420p,setsar=1[v$n];[$f:a]atrim=$(s $A):$(s $B),asetpts=PTS-STARTPTS[a$n];"
    L+="[v$n][a$n]"; n=$((n + 1))
  done
  f=$((f + 1))
done <<< "$ROWS"
ffmpeg -v error -y "${IN[@]}" -filter_complex "$G${L}concat=n=$n:v=1:a=1[v][a]" -map "[v]" -map "[a]" -r 30 -c:v libx264 -preset medium -crf ${CRF:-28} -pix_fmt yuv420p -c:a aac -b:a 96k -movflags +faststart "$2"
ffprobe -v error -show_entries format=duration,size:stream=width,height,codec_name -of csv "$2"
