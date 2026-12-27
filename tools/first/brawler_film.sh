#!/bin/bash
# THE BRAWLER, NOW AND NEW, FILMED in the running game with its sound (godot/scripts/first/brawler_play.gd).   tools/first/brawler_film.sh <scratch dir> <out.mp4> [part] [level]
set -e
D=$(realpath -m "$1"); mkdir -p "$D"; PART=${3:-film}
timeout 900 xvfb-run -a -s "-screen 0 1280x720x24" godot --path godot --rendering-driver opengl3 --resolution 1266x585 --fixed-fps 30 --write-movie "$D/film.avi" -- --only=first --cls=brawler --heroesfirst=1 --part=$PART --level=${4:-floor2} --bossintros=0 --barefilm=1 --shots="$D" --phone=1266x585 --touch=1 > "$D/film.log" 2>&1 || true
grep -a "FIRST\|KEEP\|TRY\|SCRIPT ERROR\|Parse Error" -A1 "$D/film.log" | head -40
F=$(grep -a "^KEEP" "$D/film.log" | awk '{printf "%sbetween(t,%.3f,%.3f)", (n++?"+":""), $2/30, $3/30}')
[ -n "$F" ] || exit 1
ffmpeg -v error -y -i "$D/film.avi" -vf "select='$F',setpts=N/30/TB,crop=1266:584:0:0" -af "aselect='$F',asetpts=N/SR/TB" -r 30 -c:v libx264 -preset slow -crf 20 -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart "$2"
ffprobe -v error -show_entries format=duration,size:stream=width,height,codec_name -of csv "$2"
