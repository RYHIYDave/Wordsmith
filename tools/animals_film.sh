#!/bin/bash
# THE RANGER'S SIX ANIMALS PAINTED ANEW, FILMED with the game's own sound (check_animals.gd _film): three fights, two animals in each.
#   tools/animals_film.sh <scratch dir> [--secs=6.4 --seed_b=2 --part=a]     film.avi and film.log; what it prints tells where to cut (ANIMALS CUT, ANIMALS BITE: the pictures' numbers), tools/animals_cut.sh cuts
#   (3_the_film.mp4: --secs=6.4, then CRF=23 tools/animals_cut.sh <dir>/film.avi <out> -1.4 99-285 395-581 694-880)
set -e
trap '[ -n "$KEEP" ] || rm -f godot/override.cfg' EXIT
printf '[display]\nwindow/size/viewport_width=1266\nwindow/size/viewport_height=584\n' > godot/override.cfg
mkdir -p "$1"
timeout 1500 xvfb-run -a godot --path godot --rendering-driver opengl3 --resolution 1266x585 --fixed-fps 30 --write-movie "$1/film.avi" -- --only=animals --cls=ranger --do=film \
  --rangeranew=1 --animalsanew=1 --paintedmoves=1 --heroglowbehind=1 --swipetrue=1 --heroedge=1 --crowdblows=1 --fireanew=1 --placesanew=all --deadanew=1 --cultanew=1 --mountainsmall=1 --mountaintwo=1 \
  --citysmall=1 --citytwo=1 --barefilm=1 --swipehold=1 --shots="$1" --phone=1266x585 --touch=1 "${@:2}" > "$1/film.log" 2>&1
grep -aE "ANIMALS|SCRIPT ERROR" "$1/film.log" | head -80
