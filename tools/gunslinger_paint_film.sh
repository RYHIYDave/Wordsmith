#!/bin/bash
# THE GUNSLINGER FIGHTS, in his new paint (godot/scripts/film_gunslinger.gd --fight=1): about 23 seconds on floor 12 painted anew, with the game's own sound, bare, at -17 LUFS:
#   tools/gunslinger_paint_film.sh <out.mp4> [more game flags]      (STAGE='--near=1 --floor=floor9 --spot=66,74': another film of his, elsewhere; CUT_ONLY=<folder of an earlier run>: only cut again; KEEP=<folder>: keep the run there)
set -e
OUT=$(realpath -m "$1"); shift; HERE=$(cd "$(dirname "$0")/.." && pwd); RUN=${CUT_ONLY:-${KEEP:-$(mktemp -d)}}; mkdir -p "$RUN"
NEW="--placesanew=all --deadanew=1 --cultanew=1 --mountainsmall=1 --mountaintwo=1 --golemright=1 --dancersanew=1 --citysmall=1 --citytwo=1 --palacesmall=1 --palaceguards=1 --smalltrolls=1 --heroes6=1 --heroes6open=1 --swipeholdall=1 --paintedmoves=1 --heroglowbehind=1 --swipetrue=1 --fireanew=1 --cardstrue=1 --talentstrue=1 --heroedge=1 --crowdblows=1 --hudwordsedged=1"
if [ -z "$CUT_ONLY" ]; then
  # (the picture as large as the film: a file of its own beside the project, gone afterwards)
  [ -e "$HERE/godot/override.cfg" ] && { echo "override.cfg is there already"; exit 1; }
  trap 'rm -f "$HERE/godot/override.cfg"' EXIT
  printf '[display]\nwindow/size/viewport_width=1266\nwindow/size/viewport_height=584\n' > "$HERE/godot/override.cfg"
  XDG_DATA_HOME=$(mktemp -d) timeout ${SECS:-900} xvfb-run -a godot --path "$HERE/godot" --rendering-driver opengl3 --resolution 1266x585 --fixed-fps 30 --write-movie "$RUN/f.avi" -- \
    --only=gunslingerfilm ${STAGE:---fight=1 --floor=floor12 --spot=115.6,87.0} $NEW "$@" --shots="$RUN" --phone=1266x585 --touch=1 > "$RUN/log" 2>&1
fi
grep -aE "^FILM |SCRIPT ERROR|NOT COME" "$RUN/log" | cut -c1-200
LAST=$(grep -aE "^FILM [0-9.]+ end" "$RUN/log" | awk '{print $2}'); FIRST=$(grep -aE "^FILM [0-9.]+ begin" "$RUN/log" | awk '{print $2}')
ALL=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$RUN/f.avi"); FROM=$(awk "BEGIN{print $ALL - $LAST + $FIRST}"); LONG=$(awk "BEGIN{print $LAST - $FIRST}")
# (how loud it is, then so much louder or softer that it is -17; what would still stand over -1 dB is held down)
IS=$(ffmpeg -nostdin -ss "$FROM" -t "$LONG" -i "$RUN/f.avi" -vn -af ebur128 -f null - 2>&1 | grep -aE "^ +I:" | tail -1 | awk '{print $2}'); UP=$(awk "BEGIN{print -17.0 - ($IS)}")
ffmpeg -nostdin -v error -y -ss "$FROM" -t "$LONG" -i "$RUN/f.avi" -vf crop=1266:584:0:0 -af "volume=${UP}dB,alimiter=limit=0.84:level=false,afade=t=out:st=$(awk "BEGIN{print $LONG - 0.35}"):d=0.35" \
  -c:v libx264 -preset slow -crf "${CRF:-19}" -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart "$OUT"
echo "it was $IS LUFS, turned by $UP dB"; ffmpeg -nostdin -i "$OUT" -vn -af ebur128=peak=true -f null - 2>&1 | grep -aE "^ +(I|Peak):" | tail -2; ffprobe -v error -show_entries format=duration,size -of csv=p=0 "$OUT"
