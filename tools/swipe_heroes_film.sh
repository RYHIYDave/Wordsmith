#!/bin/bash
# THE SWIPE OF THE OTHER HEROES FILMED (godot/scripts/film_swipe_heroes.gd): each one's blows at full speed, then at half, one hero after the other.   tools/swipe_heroes_film.sh <scratch dir> <out.mp4>   (NORUN=1: only put together again; ONLY=demon: film that one again; CRF=)
set -e
D=$1; WHO="brawler demon mage tinkerer"
if [ -z "$NORUN" ]; then
  [ -e godot/override.cfg ] && { echo "godot/override.cfg is there already"; exit 1; }
  trap 'rm -f godot/override.cfg' EXIT
  printf '[display]\nwindow/size/viewport_width=1266\nwindow/size/viewport_height=585\n[editor]\nmovie_writer/mjpeg_quality=1.0\n' > godot/override.cfg
  for c in ${ONLY:-$WHO}; do timeout 900 xvfb-run -a -s "-screen 0 1280x720x24" godot --path godot --rendering-driver opengl3 --resolution 1266x585 --fixed-fps 30 --write-movie "$D/$c.avi" -- --only=swipetrue --cls=$c --demonhero=1 --film=allfilm --bossintros=0 --place=floor6 --shots="$D" --phone=1266x585 --touch=1 > "$D/$c.log" 2>&1 & done
  wait
fi
F=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf; T="fontfile=$F:fontsize=30:fontcolor=white:borderw=4:bordercolor=0x0e0c24"
s() { awk "BEGIN{printf \"%.4f\", $1/30}"; }
IN=(); G=""; L=""; n=0
for c in $WHO; do
  grep -a "SHOWN\|SCRIPT ERROR" "$D/$c.log" | head -5
  read -r _ A H B < <(grep -a "^SHOWN" "$D/$c.log")
  IN+=(-i "$D/$c.avi"); N="THE ${c^^}"
  G+="[$n:v]trim=start_frame=$A:end_frame=$B,setpts=PTS-STARTPTS,crop=1266:584:0:0,drawtext=$T:text='$N':x=(w-tw)/2:y=14,drawtext=$T:text='half speed':x=(w-tw)/2:y=50:enable='gte(n,$((H - A)))',format=yuv420p,setsar=1[v$n];[$n:a]atrim=$(s $A):$(s $B),asetpts=PTS-STARTPTS[a$n];"
  L+="[v$n][a$n]"; n=$((n + 1))
done
ffmpeg -v error -y "${IN[@]}" -filter_complex "$G${L}concat=n=$n:v=1:a=1[v][a]" -map "[v]" -map "[a]" -r 30 -c:v libx264 -preset medium -crf ${CRF:-20} -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart "$2"
ffprobe -v error -show_entries format=duration,size:stream=width,height,codec_name -of csv "$2"
