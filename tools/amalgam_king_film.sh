#!/bin/bash
# The one film of the giant Amalgamation (check_amalgam_king.gd): tools/amalgam_king_film.sh <out.mp4> [seed]   (`WS_AM_TRY=1`: the fight's log only, no film)
OUT=$(realpath -m "$1"); ROOT=$(cd "$(dirname "$0")/.." && pwd); RUN=$(mktemp -d); cd "$ROOT/godot"; export WS_AM_SEED=${2:-5}
A="--only=amalgamking --bosskind=amalgam --bossintros=1 --amalgamintro=1 --amalgamgiant=1 --prisonanew=1 --shots=$RUN --phone=1266x585 --touch=1 --soundlog=$RUN/sounds.json"
if [ -n "$WS_AM_TRY" ]; then timeout 600 godot --headless --path . --fixed-fps 30 -- $A 2>&1 | grep "AMKING\|AMALGAM\|SCRIPT ERR"; exit; fi
[ -e override.cfg ] && { echo "godot/override.cfg is there already"; exit 1; }
trap 'rm -f "$ROOT/godot/override.cfg"' EXIT
printf '[display]\nwindow/size/viewport_width=1266\nwindow/size/viewport_height=584\n' > override.cfg
WS_AM_TRACE=1 timeout 900 xvfb-run -a godot --path . --rendering-driver opengl3 --fixed-fps 30 --write-movie "$RUN/f.avi" -- $A > "$RUN/log" 2>&1
grep "AMKING\|AMALGAM\|SCRIPT ERR" "$RUN/log"
A=$(grep -oE "FILM FROM [0-9]+" "$RUN/log" | awk '{print $3}'); B=$(grep -oE "FILM TO [0-9]+" "$RUN/log" | awk '{print $3}')
# (cut by its frames: a seek in the raw film lands late)
ffmpeg -v error -y -i "$RUN/f.avi" -filter_complex "[0:v]trim=start_frame=$A:end_frame=$B,setpts=PTS-STARTPTS,crop=1266:584:0:0[v];[0:a]atrim=start=$(python3 -c "print($A/30)"):end=$(python3 -c "print($B/30)"),asetpts=PTS-STARTPTS[a]" -map "[v]" -map "[a]" -c:v libx264 -crf 23 -preset medium -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart "$OUT"
# (its sounds, written down, and its music by itself, beside it)
if [ -f "$RUN/sounds.json" ]; then cp "$RUN/sounds.json" "${OUT%.mp4}_sounds_raw.json"; cp "$RUN"/sounds_MusicOut.wav "${OUT%.mp4}_music.wav"; fi
ffprobe -v error -show_entries format=duration,size -of csv=p=0 "$OUT"; rm -rf "$RUN"
