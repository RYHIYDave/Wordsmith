#!/bin/bash
# THE WARPED WORDSMITH AS PICKED, HE FIGHTS: one run, his entrance to his end, the screen bare:  tools/wsboss_picked_film.sh <run dir> [more game flags]
#   leaves film.avi (picture and sound), log.txt, sounds.raw.json in the run dir. Nothing else may run from this folder meanwhile (Godot films at the size override.cfg says).
RUN=$1; mkdir -p "$RUN"; cd "$(dirname "$0")/.."
[ -e godot/override.cfg ] && { echo "godot/override.cfg is there already"; exit 1; }
trap 'rm -f godot/override.cfg' EXIT
printf '[display]\nwindow/size/viewport_width=1266\nwindow/size/viewport_height=584\n' > godot/override.cfg
XDG_DATA_HOME="$RUN/data" timeout 1500 xvfb-run -a godot --path godot --rendering-driver opengl3 --fixed-fps 30 --write-movie "$RUN/film.avi" -- --only=wsbossanew --what=fight --wsintro=1 --wsbossanew=1 --lastanew=1 --bare=1 --class=${CLS:-brawler} --brawleranew=1 --soundlog="$RUN/sounds.raw.json" --shots="$RUN" --phone=1266x585 --touch=1 "${@:2}" > "$RUN/log.txt" 2>&1
grep -h "WSFIGHT\|SCRIPT ERROR\|SHADER ERROR" "$RUN/log.txt" | sort | uniq -c | sort -k3 | head -60
