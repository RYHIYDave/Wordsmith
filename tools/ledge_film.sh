#!/usr/bin/env bash
# THE LEDGE ROAD ANEW, ITS FILM (check_ledge_anew.gd --part=film): tools/ledge_film.sh <out.mp4> <work folder> [the game's folder, more of its flags]. Cut by tools/places_film.sh.
set -euo pipefail
out=$1; w=$(realpath -m "$2"); g=${3:-godot}; mkdir -p "$w"; rm -f "$w"/f*.jpg
XDG_DATA_HOME="$w/data" timeout 1500 xvfb-run -a godot --path "$g" --rendering-driver opengl3 --fixed-fps 30 --write-movie "$w/s.avi" -- --only=ledgeanew --floor=7 --placesanew=7 --part=film --shots="$w" --phone=1266x585 --touch=1 --queenintro=1 "${@:4}" > "$w/log.txt" 2>&1
CUT_ONLY=1 "$(dirname "$0")/places_film.sh" "$out" "$w" 7 floor7v3
