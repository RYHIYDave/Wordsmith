#!/bin/bash
# The Necromancer designed new, in the running game with everything new on (godot/scripts/film_necro.gd).
#   tools/necro_new_b_film.sh <out dir> <floor> [more game flags]            pictures (--part=page, --part=crowd, --spots=8)
#   MOVIE=1 tools/necro_new_b_film.sh <out dir> <floor> --part=all           a film with its sound: <out dir>/film.mp4
#   MOVIE=1 MB=11.7 tools/necro_new_b_film.sh <out dir> floor9 --part=horde --spot=96.5,48.5      all of her dead against a real horde (film_necro_court.gd); MB: no larger than that, in two passes
OUT=$(realpath -m "$1"); FLOOR=$2; shift 2; mkdir -p "$OUT"; HERE=$(cd "$(dirname "$0")/.." && pwd); cd "$HERE/godot"; export XDG_DATA_HOME="$OUT/data"
FLAGS=$("$HERE/tools/all_on.sh" flags)
A="--path . --rendering-driver opengl3 --resolution 1266x585 --fixed-fps 30"
B="-- --only=necrofilm --cls=necromancer --necronew=1 $FLAGS --floor=$FLOOR --shots=$OUT --phone=1266x585 --touch=1 $*"
if [ -n "$MOVIE" ]; then
  # (a movie has the project's own size: laid over it for this run, and taken away after)
  [ -e override.cfg ] && { echo "override.cfg is there already"; exit 1; }
  trap 'rm -f override.cfg' EXIT; printf '[display]\nwindow/size/viewport_width=1266\nwindow/size/viewport_height=584\n' > override.cfg
  timeout ${SECS:-900} xvfb-run -a godot $A --write-movie "$OUT/f.avi" $B > "$OUT/log" 2>&1
  # (from its first picture, which it tells itself (FROM), to its last word, 1266 x 584; as loud as a film is: -17 LUFS, no peak over -1.5 dB)
  LAST=$(grep -aE "^FILM [0-9.]+ end" "$OUT/log" | awk '{print $2}'); FROM=$(grep -a "^FROM " "$OUT/log" | awk '{print ($2 + 1) / 30}')
  [ -z "$FROM" ] && FROM=$(awk "BEGIN{print $(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT/f.avi") - $LAST - ${TAIL:-0}}")
  if [ -n "$MB" ]; then
    BV=$(awk "BEGIN{print int($MB * 8000 / $LAST - 160)}"); V="-vf crop=1266:584:0:0 -c:v libx264 -preset veryslow -tune animation -b:v ${BV}k -maxrate 3600k -bufsize 7200k -pix_fmt yuv420p -passlogfile $OUT/two"
    ffmpeg -nostdin -v error -y -ss "$FROM" -t "$LAST" -i "$OUT/f.avi" $V -pass 1 -an -f null /dev/null
    ffmpeg -nostdin -v error -y -ss "$FROM" -t "$LAST" -i "$OUT/f.avi" $V -pass 2 -af loudnorm=I=-17:TP=-1.6:LRA=11,aresample=48000 -c:a aac -b:a 144k -movflags +faststart "$OUT/film.mp4"
  else
  ffmpeg -nostdin -v error -y -ss "$FROM" -t "$LAST" -i "$OUT/f.avi" -vf crop=1266:584:0:0 -c:v libx264 -preset slow -crf "${CRF:-19}" -maxrate ${RATE:-3700}k -bufsize $((${RATE:-3700} * 2))k -pix_fmt yuv420p -af loudnorm=I=-17:TP=-1.5:LRA=11,aresample=48000 -c:a aac -b:a 160k -movflags +faststart "$OUT/film.mp4"
  fi
  ffprobe -v error -show_entries format=duration,size -of csv=p=0 "$OUT/film.mp4"
else timeout ${SECS:-600} xvfb-run -a godot $A $B > "$OUT/log" 2>&1; fi
grep -E "^FILM |^FROM |^SOUNDS |SCRIPT ERROR|^SHOWN|^OWN|^SPOT|Parse Error|Resource file not found" "$OUT/log" | cut -c1-260 | head -${LINES_:-40}
