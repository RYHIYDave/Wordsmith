#!/bin/bash
# THE RANGER, FIRST LOOK: today's, then the new one, the same hand, crowd and camera (godot/scripts/first/ranger_film.gd), with the game's own sound, bare, at -17 LUFS:
#   tools/first/ranger_film.sh <out.mp4> [more game flags]     (KEEP=<folder>: keep the runs; CUT_ONLY=<that folder>: only cut again; ONLY=0|1: one half; AT="--floor=.. --spot=..")
OUT=$(realpath -m "$1"); shift; HERE=$(cd "$(dirname "$0")/../.." && pwd); G=$HERE/godot; RUN=${CUT_ONLY:-${KEEP:-$(mktemp -d)}}; mkdir -p "$RUN"; RUN=$(realpath "$RUN"); AT=${AT:---floor=floor4}
HALVES=${ONLY:-0 1}
if [ -z "$CUT_ONLY" ]; then
  [ -e "$G/override.cfg" ] && { echo "override.cfg is there already"; exit 1; }
  trap 'rm -f "$G/override.cfg"' EXIT
  printf '[display]\nwindow/size/viewport_width=1266\nwindow/size/viewport_height=584\n' > "$G/override.cfg"
  for n in $HALVES; do
    mkdir -p "$RUN/$n"
    XDG_DATA_HOME=$(mktemp -d) timeout "${SECS:-900}" xvfb-run -a godot --path "$G" --rendering-driver opengl3 --resolution 1266x585 --fixed-fps 30 --write-movie "$RUN/$n.avi" -- \
      --only=rangermagefilm --firstfilm=1 --who=ranger --fight=1 $AT --bossintros=0 --crowdpace=0 --barefilm=1 --heroesfirst=$n "$@" --shots="$RUN/$n" --phone=1266x585 --touch=1 > "$RUN/$n.log" 2>&1 &
  done
  wait
fi
N=0; IN=(); F=""; J=""
for w in $HALVES; do
  echo "== $w"; grep -aE "^FILM |SCRIPT ERROR|Parse Error|NOT COME" "$RUN/$w.log" | sort | uniq -c | sort -k3 -n | cut -c1-200 | head -20
  LAST=$(grep -aE "^FILM [0-9.]+ end" "$RUN/$w.log" | awk '{print $2}'); FIRST=$(grep -aE "^FILM [0-9.]+ begin" "$RUN/$w.log" | awk '{print $2}')
  [ -z "$LAST" ] && { echo "no film in $w"; exit 1; }
  ALL=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$RUN/$w.avi"); FROM=$(awk "BEGIN{print $ALL - $LAST + $FIRST}"); LONG=$(awk "BEGIN{print $LAST - $FIRST}")
  IS=$(ffmpeg -nostdin -ss "$FROM" -t "$LONG" -i "$RUN/$w.avi" -vn -af ebur128 -f null - 2>&1 | grep -aE "^ +I:" | tail -1 | awk '{print $2}'); UP=$(awk "BEGIN{print -17.0 - ($IS)}")
  IN+=(-ss "$FROM" -t "$LONG" -i "$RUN/$w.avi"); F="$F[$N:v]crop=1266:584:0:0,setsar=1,fade=t=in:st=0:d=0.15,fade=t=out:st=$(awk "BEGIN{print $LONG - 0.2}"):d=0.2[v$N];[$N:a]volume=${UP}dB,afade=t=in:st=0:d=0.1,afade=t=out:st=$(awk "BEGIN{print $LONG - 0.35}"):d=0.35[a$N];"; J="$J[v$N][a$N]"; N=$((N + 1))
done
ffmpeg -nostdin -v error -y "${IN[@]}" -filter_complex "${F}${J}concat=n=$N:v=1:a=1[v][m];[m]alimiter=limit=0.84:level=false[a]" -map "[v]" -map "[a]" -r 30 -c:v libx264 -preset slow -tune animation -crf "${CRF:-17}" -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart "$OUT"
ffprobe -v error -show_entries format=duration,size -of csv=p=0 "$OUT"
