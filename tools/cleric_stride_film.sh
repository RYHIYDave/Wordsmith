#!/bin/bash
# The Cleric runs, in the running game (godot/scripts/film_cleric_stride.gd): tools/cleric_stride_film.sh <out.mp4> <floor> [more game flags]
OUT=$(realpath -m "$1"); FLOOR=$2; shift 2; RUN=$(mktemp -d)
NEW="--heroes6=1 --heroes6open=1 --swipeholdall=1 --paintedmoves=1 --heroglowbehind=1 --swipetrue=1 --fireanew=1 --cardstrue=1 --talentstrue=1 --heroedge=1 --crowdblows=1 --deadanew=1 --hudwordsedged=1 --citysmall=1 --citytwo=1"
cd "$(dirname "$0")/../godot"
[ -e override.cfg ] && [ -z "$SHARED" ] && { echo "override.cfg is there already"; exit 1; }
trap '[ -z "$SHARED" ] && rm -f override.cfg; rm -rf "$RUN"' EXIT
printf '[display]\nwindow/size/viewport_width=1266\nwindow/size/viewport_height=584\n' > override.cfg
timeout 900 xvfb-run -a godot --path . --rendering-driver opengl3 --resolution 1266x585 --fixed-fps 30 --write-movie "$RUN/f.avi" -- \
  --only=stridefilm $NEW "$@" --floor=$FLOOR --shots="$RUN" --phone=1266x585 --touch=1 > "${LOG:-$RUN/log}" 2>&1
L="${LOG:-$RUN/log}"; grep -E "^STRIDE |went |^ROUND |SCRIPT ERROR|^WARD|^BIG|^SOUNDS" "$L" | cut -c1-400
LAST=$(grep -E "^STRIDE [0-9.]+ end" "$L" | awk '{print $2}'); ALL=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$RUN/f.avi")
FROM=$(awk "BEGIN{print $ALL - $LAST}")
ffmpeg -nostdin -v error -y -ss "$FROM" -t "$LAST" -i "$RUN/f.avi" -vf crop=1266:584:0:0 -c:v libx264 -preset slow -crf "${CRF:-23}" -maxrate 3000k -bufsize 6000k -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart "$OUT"
ffprobe -v error -show_entries format=duration,size -of csv=p=0 "$OUT"
