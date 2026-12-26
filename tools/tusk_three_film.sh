#!/bin/bash
# THE JUNGLE'S THREE THINGS, PLAYED FOR THEIR FILM (check_tusk_stair.gd, the self-playing hand, nobody helped):  tools/tusk_three_film.sh <run dir> <part: ford or stair> <class> <seed> [flags]
# <run dir>/<part>_<seed>.avi and its log (FILM <what> <picture>); tools/tusk_three_cut.py puts the pieces together.
RUN=$(realpath -m "$1"); P=$2; C=$3; N=$4; shift 4; mkdir -p "$RUN"; GAME=${GAME:-$(cd "$(dirname "$0")/.." && pwd)/godot}; X=$(mktemp -d)
printf '[display]\nwindow/size/viewport_width=1266\nwindow/size/viewport_height=584\n[editor]\nmovie_writer/mjpeg_quality=0.95\n' > "$GAME/override.cfg"
XDG_DATA_HOME=$X timeout 1500 xvfb-run -a godot --path "$GAME" --rendering-driver opengl3 --fixed-fps 30 --write-movie "$RUN/${P}_$N.avi" -- --only=tuskstair --part=$P --portalrun=1 --splash=0 --phone=1266x585 --touch=1 --shop=fake --ad=fake \
  --truehand=1 --newfights=done --hordes=1 --placesanew=all --chiefjungle=1 --cls=$C --seed=$N --lv=${LV:-9} --bossclean=1 --barefilm=1 --crowdpace=0 --shots="$RUN" "$@" > "$RUN/${P}_$N.log" 2>&1
rm -rf "$X" "$GAME/override.cfg"; grep -aE "^(FILM|STAIR|LIFE)|SCRIPT ERROR" "$RUN/${P}_$N.log" | head -60
