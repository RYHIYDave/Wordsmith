#!/bin/bash
# The Cannoneer's and the Assassin's holds in the running game, ten seconds each (film_two_holds.gd), the phone's picture with its sound: tools/two_holds_film.sh <out.mp4> [more game flags]     KEEP=<dir>: the raw films and logs stay there
OUT=$(realpath -m "$1"); shift; RUN=${KEEP:-$(mktemp -d)}; mkdir -p "$RUN"; rm -f "$RUN/list"
NEW="--heroes6=1 --heroes6open=1 --swipeholdall=1 --warrioranew=1 --warriormoves=1 --paintedmoves=1 --swipetrue=1 --cardstrue=1 --talentstrue=1 --heroedge=1 --crowdblows=1 --heroglowbehind=1 --placesanew=all --newfights=1 --deadanew=1 --cultanew=1 --mountainsmall=1 --mountaintwo=1 --dancersanew=1 --citysmall=1 --citytwo=1 --palacesmall=1 --palaceguards=1 --smalltrolls=1 --itemsanew=1 --bossintros=0"
cd "$(dirname "$0")/../godot"
[ -e override.cfg ] && { echo "override.cfg is there already"; exit 1; }
trap 'rm -f override.cfg; [ -z "$KEEP" ] && rm -rf "$RUN"' EXIT
printf '[display]\nwindow/size/viewport_width=1266\nwindow/size/viewport_height=584\n' > override.cfg
for w in ${WHO:-cannoneer assassin}; do
  timeout 600 xvfb-run -a godot --path . --rendering-driver opengl3 --resolution 1266x585 --fixed-fps 30 --write-movie "$RUN/$w.avi" -- \
    --only=twoholds $NEW --cls=$w --floor=${FLOOR:-floor8} --laying=${LAYING:-floor8v3_n1} --spot=${SPOT:-22.8,45.2} --kinds=${KINDS:-devil,cultist,rubbling} --shots="$RUN" --phone=1266x585 --touch=1 "$@" > "$RUN/$w.log" 2>&1 &
done
wait
for w in ${WHO:-cannoneer assassin}; do
  grep -E "^FILM |SCRIPT ERROR" "$RUN/$w.log"
  ALL=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$RUN/$w.avi")
  read -r F L < <(grep -oE "^FILM [0-9.]+ (stands|ends)" "$RUN/$w.log" | awk '{print $2}' | paste -sd' ')
  ffmpeg -nostdin -v error -y -ss "$(awk "BEGIN{print $ALL - $L + $F - 0.03}")" -t "$(awk "BEGIN{print $L - $F}")" -i "$RUN/$w.avi" -vf crop=1266:584:0:0 -c:v libx264 -preset slow -crf "${CRF:-20}" -maxrate 3000k -bufsize 6000k -pix_fmt yuv420p -c:a aac -b:a 128k "$RUN/$w.mp4"
  echo "file '$RUN/$w.mp4'" >> "$RUN/list"
done
ffmpeg -v error -y -f concat -safe 0 -i "$RUN/list" -c copy -movflags +faststart "$OUT"
ffprobe -v error -show_entries format=duration,size -of csv=p=0 "$OUT"
