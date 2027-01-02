#!/bin/bash
# THE ASSASSIN WHOLE, ONE FILM (godot/scripts/first/film_assassin.gd):  tools/first/assassin_film.sh <out.mp4> [more flags]      KEEP=<file.avi>: the take as it came, kept (AT in the log: where the film begins in it)
#   STILLS="2.1 7.3": these seconds of it as PNG beside it.   1266 x 584, thirty pictures a second, with the game's own sound.
OUT=$(realpath -m "$1"); shift; ROOT=$(realpath "$(dirname "$0")/../.."); RUN=$(mktemp -d); G="$ROOT/godot"
[ -e "$G/override.cfg" ] && { echo "override.cfg is there already"; exit 1; }
trap 'rm -f "$G/override.cfg"; rm -rf "$RUN"' EXIT
printf '[display]\nwindow/size/viewport_width=1266\nwindow/size/viewport_height=584\n' > "$G/override.cfg"
export LAYING="${LAYING:-floor6v3}"
MOVIE="$RUN/m.avi" "$ROOT/tools/first/game.sh" "$RUN/o" "${MOST:-560}" --only=firstfilm --of=${WHO:-assassin} --heroesfirst=1 --paintedmoves=1 --hordes=0 --plan=three --floor="${FLOOR:-floor6}" --spot=${SPOT:-59,107} --kinds=skeleton --large=qgolem "$@"
ALL=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$RUN/m.avi"); LAST=$(grep -oE "^FILM [0-9.]+ end$" "$RUN/o/log" | awk '{print $2}'); FROM=$(grep -oE "^FILM [0-9.]+ ${WHO:-assassin}$" "$RUN/o/log" | awk '{print $2}')
[ -z "$LAST" ] && { echo "not filmed to its end"; tail -5 "$RUN/o/log"; cp "$RUN/o/log" "$OUT.log"; exit 1; }
AT=$(awk "BEGIN{print $ALL - 0.2 - ($LAST - $FROM) + 0.034}"); mkdir -p "$(dirname "$OUT")"; cp "$RUN/o/log" "$OUT.log"
[ -n "$KEEP" ] && { cp "$RUN/m.avi" "$KEEP"; echo "AT $AT" >> "$OUT.log"; }
for s in $STILLS; do ffmpeg -nostdin -v error -y -ss "$(awk "BEGIN{print $AT + $s}")" -i "$RUN/m.avi" -frames:v 1 -vf crop=1266:584:0:0 "${OUT%.mp4}_$s.png"; done
LONG=$(awk "BEGIN{print $LAST - $FROM - 0.07}"); RATE=$(awk "BEGIN{printf \"%dk\", ${MB:-12.4} * 8192 / $LONG - 170}")
# (as good as it goes into 13 MB: twice over)
for pass in 1 2; do ffmpeg -nostdin -v error -y -ss "$AT" -t "$LONG" -i "$RUN/m.avi" -vf "crop=1266:584:0:0" -r 30 -c:v libx264 -preset medium -b:v "$RATE" -pass $pass -passlogfile "$RUN/p" -pix_fmt yuv420p $([ $pass = 1 ] && echo "-an -f null /dev/null" || echo "-c:a aac -b:a 160k -movflags +faststart $OUT"); done
ffprobe -v error -show_entries format=duration,size -of csv=p=0 "$OUT"
