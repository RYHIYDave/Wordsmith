#!/bin/bash
# Every hero's big move in one film, with its sound (film_big.gd): tools/big_film.sh <out.mp4> [more game flags, e.g. --of=mage,demon]
OUT=$1; shift; RUN=$(mktemp -d)
cd "$(dirname "$0")/../godot"
# (the movie writer takes the project's own size, 960 x 540: for this run the phone's)
trap 'rm -f override.cfg; rm -rf "$RUN"' EXIT
printf '[display]\nwindow/size/viewport_width=1266\nwindow/size/viewport_height=584\n' > override.cfg
timeout 1500 xvfb-run -a godot --path . --rendering-driver opengl3 --resolution 1266x585 --fixed-fps 30 --write-movie "$RUN/big.avi" -- \
  --only=bigfilm --swipeholdall=1 --demonhero=1 "$@" --shots="$RUN" --phone=1266x585 --touch=1 > "$RUN/film.log" 2>&1
grep -E "^FILM|SCRIPT ERROR" "$RUN/film.log"
# (what the game shows before the first hero is cut off: the film is as long as film_big.gd counts)
LONG=$(grep -oE "^FILM [0-9.]+ end" "$RUN/film.log" | awk '{print $2}')
ALL=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$RUN/big.avi")
FROM=$(python3 -c "print(max(0,$ALL-$LONG-0.1))")
ffmpeg -v error -y -ss "$FROM" -i "$RUN/big.avi" -vf crop=1266:584:0:0 -c:v libx264 -preset slow -crf "${CRF:-25}" -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart "$OUT"
