#!/bin/bash
# ICE, LIGHTNING, VENOM and FIRE AND ICE MET, FILMED (godot/scripts/film_swipe_true.gd materials, material_pack): each word today and new side by side, on a pale floor and in the
# dark, at full speed and slowed; then a pack with one after the other.   tools/materials_film.sh <scratch dir> <out.mp4>   (NORUN=1: only put together again; CRF=)
set -e
S=$1; WORDS="frost lightning poison scald"
if [ -z "$NORUN" ]; then
  [ -e godot/override.cfg ] && { echo "godot/override.cfg is there already"; exit 1; }
  trap 'rm -f godot/override.cfg' EXIT
  printf '[display]\nwindow/size/viewport_width=1266\nwindow/size/viewport_height=585\n[editor]\nmovie_writer/mjpeg_quality=1.0\n' > godot/override.cfg
  run() { timeout 900 xvfb-run -a -s "-screen 0 1280x720x24" godot --path godot --rendering-driver opengl3 --resolution 1266x585 --fixed-fps 30 --write-movie "$S/$1.avi" -- --only=swipetrue --cls=warrior --warrioranew=1 --warriormoves=1 --bossintros=0 --place=floor6 --same=1 --shots="$S" --phone=1266x585 --touch=1 "${@:2}" > "$S/$1.log" 2>&1; }
  run day --film=materials & run dark --film=materials --floor=floor3 --dark=1 & run pack --film=materialpack --floor=floor3 --dark=1 & wait
fi
grep -a "^PACK\|SCRIPT ERROR\|^SEG" "$S/day.log" "$S/dark.log" "$S/pack.log" | sed 's/.*\///' | head -40
F=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf; T="fontfile=$F:fontcolor=white:borderw=4:bordercolor=0x0e0c24:fontsize"
s() { awk "BEGIN{printf \"%.4f\", $1/30}"; }
G=""; L=""; n=0
for w in $WORDS; do
  NAME=${w^^}
  for f in 0:day 1:dark; do
    i=${f%%:*}; q=${f##*:}
    read -r _ _ _ A0 _ A1 < <(grep -a "^SEG 0 $w " "$S/$q.log"); read -r _ _ _ B0 _ B1 < <(grep -a "^SEG 1 $w " "$S/$q.log")
    [ $((A1 - A0)) = $((B1 - B0)) ] || echo "THE HALVES OF $w ARE NOT AS LONG: $((A1 - A0)) $((B1 - B0))"
    H="format=gbrp,crop=633:584:316:0:exact=1,setpts=PTS-STARTPTS"
    G+="[$i:v]trim=start_frame=$A0:end_frame=$A1,$H,drawtext=$T=30:text=TODAY:x=(w-tw)/2:y=14[l$n];[$i:v]trim=start_frame=$B0:end_frame=$B1,$H,drawtext=$T=30:text=NEW:x=(w-tw)/2:y=14[r$n];[l$n][r$n]hstack=shortest=1,drawbox=x=632:y=0:w=2:h=584:color=0x0e0c24:t=fill,drawtext=$T=36:text='$NAME':x=(w-tw)/2:y=536,format=yuv420p,setsar=1[v$n];[$i:a]atrim=$(s $B0):$(s $B1),asetpts=PTS-STARTPTS[a$n];"
    L+="[v$n][a$n]"; n=$((n + 1))
  done
done
for w in $WORDS; do
  read -r _ _ _ A _ B < <(grep -a "^SEG 2 $w " "$S/pack.log")
  G+="[2:v]trim=start_frame=$A:end_frame=$B,setpts=PTS-STARTPTS,crop=1266:584:0:0,drawtext=$T=36:text='${w^^}':x=(w-tw)/2:y=14,format=yuv420p,setsar=1[v$n];[2:a]atrim=$(s $A):$(s $B),asetpts=PTS-STARTPTS[a$n];"; L+="[v$n][a$n]"; n=$((n + 1))
done
ffmpeg -v error -y -i "$S/day.avi" -i "$S/dark.avi" -i "$S/pack.avi" -filter_complex "$G${L}concat=n=$n:v=1:a=1[v][a]" -map "[v]" -map "[a]" -r 30 -c:v libx264 -preset medium -crf ${CRF:-26} -pix_fmt yuv420p -c:a aac -b:a 112k -movflags +faststart "$2"
ffprobe -v error -show_entries format=duration,size:stream=width,height,codec_name -of csv "$2"
