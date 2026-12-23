#!/usr/bin/env bash
# THE FILM OF THE DRUMMER'S MOVES, from the running game with its sound, in parts recorded side by side and joined:
#   tools/drummer_film.sh <out.mp4> [parts: lists of moves, as "beat,sweep" "slam"]
OUT=$(realpath -m "$1"); shift
[ $# -gt 0 ] || set -- found,idle,walk,beat sweep,slam,lift charge,stamp,shake smash,pound,fall
RUN=$(mktemp -d)
cd "$(dirname "$0")/.."
printf '[display]\nwindow/size/viewport_width=1266\nwindow/size/viewport_height=584\n' > godot/override.cfg
trap 'rm -f godot/override.cfg' EXIT
n=0
for part in "$@"; do
  mkdir "$RUN/$n"
  (
    timeout 1700 xvfb-run -a -s "-screen 0 1280x720x24" godot --path godot --rendering-driver opengl3 --fixed-fps 30 --write-movie "$RUN/$n/w.avi" -- \
      --only=drummer --snow=1 --place=battle --drummer=film --moves="$part" --shots="$RUN/$n" --phone=1266x585 --touch=1 > "$RUN/$n/log" 2>&1
    # (what is before the first move is cut: the floor coming in, its name)
    at=$(grep -a 'DRUMMER FILM FROM' "$RUN/$n/log" | grep -oE '[0-9.]+$')
    ffmpeg -v error -y -ss "${at:-0}" -i "$RUN/$n/w.avi" -c:v libx264 -crf "${CRF:-25}" -preset medium -pix_fmt yuv420p -c:a aac -b:a 128k "$RUN/$n/p.mp4"
    rm -f "$RUN/$n/w.avi"
  ) &
  sleep 3
  n=$((n + 1))
done
wait
cat "$RUN"/*/log | grep -a 'DRUMMER\|SCRIPT ERROR' | sort | uniq -c
for i in $(seq 0 $((n - 1))); do echo "file '$RUN/$i/p.mp4'"; done > "$RUN/list"
ffmpeg -v error -y -f concat -safe 0 -i "$RUN/list" -c copy -movflags +faststart "$OUT"
ffprobe -v error -show_entries format=duration,size -of csv=p=0 "$OUT"
