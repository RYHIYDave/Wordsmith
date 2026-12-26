#!/bin/bash
# WIND, FOG AND DARK, one film: tools/wind_film.sh <run dir> shoot   the Carrion Queen's fight to the end of her first Eclipse, and the end boss's four clouds in turn, each the
#   true fight, bare, with its sounds: <dir>/queen.avi, <dir>/clouds.avi (nothing else may run from this folder meanwhile: Godot films at the size override.cfg says)
# tools/wind_film.sh <run dir> cut "queen:22 clouds:9 ..." "11 3 ..." <out.mp4>   from those seconds on, each so long, one after another
RUN=$(realpath -m "$1"); cd "$(dirname "$0")/.."; mkdir -p "$RUN"
G="timeout 600 xvfb-run -a godot --path godot --rendering-driver opengl3 --fixed-fps 30"; ON="--phone=1266x585 --touch=1 --barefilm=1 --bossclean=1"
if [ "$2" = shoot ]; then
  [ -e godot/override.cfg ] && { echo "godot/override.cfg is there already"; exit 1; }
  trap 'rm -f godot/override.cfg' EXIT
  printf '[display]\nwindow/size/viewport_width=1266\nwindow/size/viewport_height=584\n' > godot/override.cfg
  XDG_DATA_HOME="$RUN/data_q" $G --write-movie "$RUN/queen.avi" -- --only=queenanew --what=fight --secs=34 --hand=good --newfights=queen --placesanew=7 --nodrops=1 --shots="$RUN" $ON > "$RUN/queen.log" 2>&1 &
  XDG_DATA_HOME="$RUN/data_c" $G --write-movie "$RUN/clouds.avi" -- --only=wsbossanew --what=fight --film=clouds --wsintro=0 --bossintros=0 --newfights=done --bare=1 --class=warrior --shots="$RUN" $ON > "$RUN/clouds.log" 2>&1 &
  wait; grep -h "CQMOVE queen:eclipse\|WSFRAME\|SCRIPT ERROR\|SHADER ERROR" "$RUN"/*.log; exit; fi
L=($4); N=0; rm -f "$RUN"/cut_*.mp4 "$RUN/list"
for q in $3; do f=$(printf "$RUN/cut_%02d.mp4" $N); long=${L[$N]}; N=$((N+1)); echo "file '$f'" >> "$RUN/list"
  ffmpeg -v error -y -ss "${q#*:}" -i "$RUN/${q%%:*}.avi" -t "$long" -af "afade=t=in:d=0.08,afade=t=out:st=$(echo "$long - 0.12" | bc):d=0.12" -vf "setsar=1" -r 30 -c:v libx264 -preset slow -crf 21 -maxrate 3300k -bufsize 6600k -pix_fmt yuv420p -c:a aac -ar 44100 -ac 2 -b:a 160k "$f"; done
ffmpeg -v error -y -f concat -safe 0 -i "$RUN/list" -c:v copy -af "loudnorm=I=-17:TP=-1.5:LRA=11" -c:a aac -ar 44100 -b:a 160k "$5"; ls -la "$5"
