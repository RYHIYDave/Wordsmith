#!/bin/bash
# All twelve heroes, eight seconds each (film_twelve.gd), one film a floor with its sound: tools/twelve_film.sh <out.mp4> <heroes, commas> <floor> [more game flags]. Filmed in parts of three beside one another.
OUT=$(realpath -m "$1"); WHO=$2; FLOOR=$3; shift 3; RUN=$(mktemp -d)
NEW="--heroes6=1 --heroes6open=1 --swipeholdall=1 --warrioranew=1 --warriormoves=1 --paintedmoves=1 --rangeranew=1 --mageanew=1 --brawleranew=1 --tinkereranew=1 --tinkturrets=1 --demonhero=1 --heroglowbehind=1 --swipetrue=1 --fireanew=1 --cardstrue=1 --talentstrue=1 --heroedge=1 --crowdblows=1"
cd "${TREE:-$(dirname "$0")/..}/godot"
[ -e override.cfg ] && { echo "override.cfg is there already"; exit 1; }
trap 'rm -f override.cfg; rm -rf "$RUN"' EXIT
printf '[display]\nwindow/size/viewport_width=1266\nwindow/size/viewport_height=584\n' > override.cfg
n=0
for p in $(echo "$WHO" | tr ',' '\n' | paste -sd ',\n'); do
  timeout 600 xvfb-run -a godot --path . --rendering-driver opengl3 --resolution 1266x585 --fixed-fps 30 --write-movie "$RUN/$n.avi" -- \
    --only=twelvefilm $NEW "$@" --floor=$FLOOR --of=$p --shots="$RUN" --phone=1266x585 --touch=1 > "$RUN/$n.log" 2>&1 &
  n=$((n + 1))
done
wait
for i in $(seq 0 $((n - 1))); do
  grep -E "^FILM |SCRIPT ERROR" "$RUN/$i.log"
  LAST=$(grep -oE "^FILM [0-9.]+ end" "$RUN/$i.log" | awk '{print $2}')
  ALL=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$RUN/$i.avi")
  while read -r _ at who; do
    [ "$who" = end ] && continue
    FROM=$(awk "BEGIN{print $ALL - $LAST + $at - 0.03}")
    L=$(grep -oE "^ENDS $who [0-9.]+" "$RUN/$i.log" | awk -v a="$at" '{print $3 - a}')
    ffmpeg -nostdin -v error -y -ss "$FROM" -t $L -i "$RUN/$i.avi" -vf crop=1266:584:0:0 -c:v libx264 -preset slow -crf "${CRF:-28}" -maxrate 1700k -bufsize 3400k -pix_fmt yuv420p -c:a aac -b:a 128k "$RUN/p_$i-$at.mp4"
    echo "file '$RUN/p_$i-$at.mp4'" >> "$RUN/list"
  done < <(grep "^FILM " "$RUN/$i.log")
done
ffmpeg -v error -y -f concat -safe 0 -i "$RUN/list" -c copy -movflags +faststart "$OUT"
ffprobe -v error -show_entries format=duration,size -of csv=p=0 "$OUT"
