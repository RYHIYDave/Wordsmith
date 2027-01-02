#!/bin/bash
# WHAT EACH MOVE OF THE TINKERER'S DOES, told, not filmed (godot/scripts/first/film_tinkerer.gd --act=check):  tools/first/tinkerer_check.sh <out dir> [more flags]
OUT=$(realpath -m "$1"); shift; cd "$(dirname "$0")/../.." || exit 1
LAYING="${LAYING:-floor6v3}" SKIPREAD=1 tools/first/game.sh "$OUT" 170 --only=firstfilm --of=tinkerer --heroesfirst=tinkerer --paintedmoves=1 --hordes=0 --plan=three --act=check --floor=floor6 --spot=59,107 --kinds=skeleton --large=qgolem "$@"
grep -hE "^TRIED|^CHECK END|SCRIPT ERROR" -A1 "$OUT/log" | cut -c1-420
