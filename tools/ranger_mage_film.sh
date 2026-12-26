#!/bin/bash
# THE RANGER AND THE MAGE FIGHT, in their calm paint (godot/scripts/film_ranger_mage.gd): each half a minute in a real horde, he in the Quarry, she in the palace garden, both painted anew,
# with the game's own sound, bare, at -17 LUFS:
#   tools/ranger_mage_film.sh <out.mp4> [more game flags]      (KEEP=<folder>: keep the two runs there; CUT_ONLY=<that folder>: only cut again; ONLY=ranger|mage: one of them; PROJECT=<a godot folder>: another tree's)
OUT=$(realpath -m "$1"); shift; HERE=$(cd "$(dirname "$0")/.." && pwd); G=${PROJECT:-$HERE/godot}; RUN=${CUT_ONLY:-${KEEP:-$(mktemp -d)}}; mkdir -p "$RUN"; RUN=$(realpath "$RUN")
NEW="--placesanew=all --newfights=done --deadanew=1 --cultanew=1 --mountainsmall=1 --mountaintwo=1 --golemright=1 --dancersanew=1 --citysmall=1 --citytwo=1 --palacesmall=1 --palaceguards=1 --smalltrolls=1 --itemsanew=1 --bossintros=0 --heroes6=1 --heroes6open=1 --swipeholdall=1 --paintedmoves=1 --rangeranew=1 --mageanew=1 --heroglowbehind=1 --swipetrue=1 --fireanew=1 --cardstrue=1 --talentstrue=1 --heroedge=1 --crowdblows=1 --hordes=1 --crowdpace=0 --barefilm=1"
WHO=${ONLY:-ranger mage}
if [ -z "$CUT_ONLY" ]; then
  # (the picture as large as the film: a file of its own beside the project, gone afterwards)
  [ -e "$G/override.cfg" ] && { echo "override.cfg is there already"; exit 1; }
  trap 'rm -f "$G/override.cfg"' EXIT
  printf '[display]\nwindow/size/viewport_width=1266\nwindow/size/viewport_height=584\n' > "$G/override.cfg"
  for w in $WHO; do
    case $w in ranger) AT="--floor=floor6 --spot=57.0,76.5";; mage) AT="--floor=floor16 --spot=62.5,36.5";; esac
    XDG_DATA_HOME=$(mktemp -d) timeout "${SECS:-1500}" xvfb-run -a godot --path "$G" --rendering-driver opengl3 --resolution 1266x585 --fixed-fps 30 --write-movie "$RUN/$w.avi" -- \
      --only=rangermagefilm --who=$w --fight=1 $AT $NEW "$@" --shots="$RUN" --phone=1266x585 --touch=1 > "$RUN/$w.log" 2>&1 &
  done
  wait
fi
N=0; IN=(); F=""
for w in $WHO; do
  echo "== $w"; grep -aE "^FILM |SCRIPT ERROR|NOT COME" "$RUN/$w.log" | cut -c1-200
  LAST=$(grep -aE "^FILM [0-9.]+ end" "$RUN/$w.log" | awk '{print $2}'); FIRST=$(grep -aE "^FILM [0-9.]+ begin" "$RUN/$w.log" | awk '{print $2}')
  ALL=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$RUN/$w.avi"); FROM=$(awk "BEGIN{print $ALL - $LAST + $FIRST}"); LONG=$(awk "BEGIN{print $LAST - $FIRST}")
  IN+=(-ss "$FROM" -t "$LONG" -i "$RUN/$w.avi"); F="$F[$N:v]crop=1266:584:0:0,setsar=1,fade=t=in:st=0:d=0.2,fade=t=out:st=$(awk "BEGIN{print $LONG - 0.25}"):d=0.25[v$N];[$N:a]afade=t=in:st=0:d=0.1,afade=t=out:st=$(awk "BEGIN{print $LONG - 0.35}"):d=0.35[a$N];"; N=$((N + 1))
done
J=""; for ((i = 0; i < N; i++)); do J="$J[v$i][a$i]"; done
# (how loud both are together, then so much louder or softer that it is -17; what would still stand over -1 dB is held down)
ffmpeg -nostdin -v error -y "${IN[@]}" -filter_complex "${F}${J}concat=n=$N:v=1:a=1[v][a]" -map "[v]" -map "[a]" -c:v libx264 -preset ultrafast -crf 8 -c:a pcm_s16le "$RUN/both.mkv"
IS=$(ffmpeg -nostdin -i "$RUN/both.mkv" -vn -af ebur128 -f null - 2>&1 | grep -aE "^ +I:" | tail -1 | awk '{print $2}'); UP=$(awk "BEGIN{print -17.0 - ($IS)}")
ffmpeg -nostdin -v error -y -i "$RUN/both.mkv" -af "volume=${UP}dB,alimiter=limit=0.84:level=false" -c:v libx264 -preset slow -crf "${CRF:-21}" -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart "$OUT"
echo "it was $IS LUFS, turned by $UP dB"; ffmpeg -nostdin -i "$OUT" -vn -af ebur128=peak=true -f null - 2>&1 | grep -aE "^ +(I|Peak):" | tail -2; ffprobe -v error -show_entries format=duration,size -of csv=p=0 "$OUT"
