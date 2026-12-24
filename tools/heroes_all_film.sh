#!/bin/bash
# EVERY HERO WITH EVERY MATERIAL, FILMED (godot/scripts/film_every_hero.gd): one hero after the other in a pack, fire, ice, lightning and venom by turns, full speed.
#   tools/heroes_all_film.sh <scratch dir> <out.mp4>   (NORUN=1: only put together again; ONLY="ranger mage": film those again; CRF=)
set -e
S=$1
# <name> <hero> <caption> <seconds a word> <words> <floor: 6 pale, 3 dark> [weapon]
ROWS="sword warrior WARRIOR,_SWORD 2.5 fire,frost 6
axe warrior WARRIOR,_AXE 2.5 lightning 6 axe
hammer warrior WARRIOR,_HAMMER 2.5 poison 6 hammer
ranger ranger RANGER 2.5 fire,frost,lightning,poison 3
mage mage MAGE 2.5 fire,frost,lightning,poison 6
brawler brawler BRAWLER 2 plain,fire,frost,lightning,poison 3
tinkerer tinkerer TINKERER 2.2 fire,frost,lightning,poison 6
warlock warlock WARLOCK 2 fire,frost,lightning,poison 3
demon demon DEMON 2 fire,frost,lightning,poison 6"
if [ -z "$NORUN" ]; then
  [ -e godot/override.cfg ] && { echo "godot/override.cfg is there already"; exit 1; }
  trap 'rm -f godot/override.cfg' EXIT
  printf '[display]\nwindow/size/viewport_width=1266\nwindow/size/viewport_height=585\n[editor]\nmovie_writer/mjpeg_quality=1.0\n' > godot/override.cfg
  n=0
  while read -r name cls _ secs words fl arm; do
    [ -n "$ONLY" ] && [[ " $ONLY " != *" $name "* ]] && continue
    X="--floor=floor$fl"; [ "$fl" = 3 ] && X="$X --dark=1"; [ -n "$arm" ] && X="$X --arms=$arm"
    timeout 600 xvfb-run -a -s "-screen 0 1280x720x24" godot --path godot --rendering-driver opengl3 --resolution 1266x585 --fixed-fps 30 --write-movie "$S/$name.avi" -- --only=swipetrue --film=every --cls=$cls --demonhero=1 --warrioranew=1 --warriormoves=1 --bossintros=0 --place=floor6 --words=$words --secs=$secs $X --shots="$S" --phone=1266x585 --touch=1 > "$S/$name.log" 2>&1 < /dev/null &
    n=$((n + 1)); [ $((n % 4)) = 0 ] && wait
  done <<< "$ROWS"
  wait
fi
F=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf; T="fontfile=$F:fontcolor=white:borderw=4:bordercolor=0x0e0c24:fontsize"
s() { awk "BEGIN{printf \"%.4f\", $1/30}"; }
IN=(); G=""; L=""; n=0; f=0
while read -r name cls cap secs words fl arm; do
  grep -a "SCRIPT ERROR" "$S/$name.log" | sort | uniq -c | head -3
  IN+=(-i "$S/$name.avi")
  for w in ${words//,/ }; do
    read -r _ _ _ A B < <(grep -a "^SEG 1 $w " "$S/$name.log")
    N=$(sed 's/plain/NO WORD/;s/fire/FIRE/;s/frost/ICE/;s/lightning/LIGHTNING/;s/poison/VENOM/' <<< "$w"); C=${cap//_/ }; C=${C//,/\\,}
    G+="[$f:v]trim=start_frame=$A:end_frame=$B,setpts=PTS-STARTPTS,crop=1266:584:0:0,drawtext=$T=30:text='$C':x=(w-tw)/2:y=12,drawtext=$T=22:text='$N':x=(w-tw)/2:y=48,format=yuv420p,setsar=1[v$n];[$f:a]atrim=$(s $A):$(s $B),asetpts=PTS-STARTPTS[a$n];"
    L+="[v$n][a$n]"; n=$((n + 1))
  done
  f=$((f + 1))
done <<< "$ROWS"
ffmpeg -v error -y "${IN[@]}" -filter_complex "$G${L}concat=n=$n:v=1:a=1[v][a]" -map "[v]" -map "[a]" -r 30 -c:v libx264 -preset medium -crf ${CRF:-27} -pix_fmt yuv420p -c:a aac -b:a 112k -movflags +faststart "$2"
ffprobe -v error -show_entries format=duration,size:stream=width,height,codec_name -of csv "$2"
