#!/bin/bash
# The Physician's new fight filmed, one run, the game's own sound: tools/physician_fight_film.sh <run dir> <out.mp4> <from s> <to s after his fall, or -N: N s long> <MB> [check's flags ...]
#   leaves in <run dir>: film.avi, log.txt, sounds.raw.json (every sound: sfx_log.gd), the music and the hall's air by themselves
RUN=$(realpath -m "$1"); OUT=$(realpath -m "$2"); FROM=$3; TO=$4; MB=$5; shift 5; ROOT=$(cd "$(dirname "$0")/.." && pwd); mkdir -p "$RUN" "$(dirname "$OUT")"
if [ "$1" != "--cut" ]; then cd "$ROOT/godot"; rm -f "$RUN"/film.avi
# (the film as large as the phone's picture: the film's size is the project's, set before the game begins; two films at once share the file)
printf '[display]\nwindow/size/viewport_width=1266\nwindow/size/viewport_height=584\n' > override.cfg; (sleep 25; rm -f "$ROOT/godot/override.cfg") &
timeout 1500 xvfb-run -a godot --path . --rendering-driver opengl3 --fixed-fps 30 --write-movie "$RUN/film.avi" -- --only=physicianfight --physicianfight=1 --what=fight --soundlog="$RUN/sounds.raw.json" --shots="$RUN" --phone=1266x585 --touch=1 "$@" > "$RUN/log.txt" 2>&1; fi
grep -E "SCRIPT ERROR|PHFIGHT (T|D|F|h)" "$RUN/log.txt" | cut -c1-260
A=$(grep -oE "PHFIGHT FROM [0-9]+" "$RUN/log.txt" | awk '{print $3}'); D=$(grep -oE "PHFIGHT DEAD AT [0-9]+" "$RUN/log.txt" | awk '{print $4}')
SS=$(python3 -c "print($A/30+$FROM)"); T=$(python3 -c "print(-($TO) if $TO<0 else $D/30+$TO-($A/30+$FROM))"); K=$(python3 -c "print(int($MB*8000/$T-100))")
ffmpeg -v error -y -ss "$SS" -t "$T" -i "$RUN/film.avi" -vf "scale=1266:584:flags=neighbor,format=yuv420p" -c:v libx264 -preset medium -b:v ${K}k -maxrate $((K*2))k -bufsize $((K*3))k -c:a aac -b:a 96k -movflags +faststart "$OUT"
ffprobe -v error -show_entries format=duration,size -of csv=p=0 "$OUT"
