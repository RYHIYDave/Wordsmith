#!/bin/bash
# The Fleshmancer's whole fight in the running game, the phone's picture, with its sound, nothing written over it: tools/flesh_heart_film.sh <out dir> <seed> [more flags]
# Leaves <out>/fight_<seed>.avi, .log (FLESHFIGHT FROM / ENDS / OVER: the pictures at which he wakes, dies, and it is over) and sounds_<seed>.json
OUT=$(realpath -m "$1"); SEED=$2; shift 2; mkdir -p "$OUT"; cd "$(dirname "$0")/.."
# (the movie writer takes the project's own size: the phone's, for this run only)
SIZE=$(printf '[display]\nwindow/size/viewport_width=1266\nwindow/size/viewport_height=584')
if [ -e godot/override.cfg ]; then [ "$(cat godot/override.cfg)" = "$SIZE" ] || { echo "another godot/override.cfg is there already"; exit 1; }
else trap 'rm -f godot/override.cfg' EXIT; echo "$SIZE" > godot/override.cfg; fi
timeout 2400 xvfb-run -a godot --path godot --rendering-driver opengl3 --resolution 1266x585 --fixed-fps 30 --write-movie "$OUT/fight_$SEED.avi" -- \
  --only=fleshfight --what=fight --hands=film --asfilm=1 --clean=1 --tell=1 --seed=$SEED --bossintros=0 --fleshanew=1 --fleshfight=1 --prisonanew=1 --shots="$OUT" --soundlog="$OUT/sounds_$SEED.json" --phone=1266x585 --touch=1 "$@" > "$OUT/fight_$SEED.log" 2>&1
grep -E "^FLESHFIGHT|SCRIPT ERROR|SHADER ERROR" "$OUT/fight_$SEED.log" | cut -c1-700
