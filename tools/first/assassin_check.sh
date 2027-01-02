#!/bin/bash
# WHAT EACH MOVE OF THE ASSASSIN'S DOES, told, not filmed (godot/scripts/first/film_assassin.gd --act=check), three runs beside each other:  tools/first/assassin_check.sh <out dir> [more flags]
OUT=$(realpath -m "$1"); shift; cd "$(dirname "$0")/../.." || exit 1
export LAYING="${LAYING:-floor6v3}" SKIPREAD=1
run() { MV="$1"; D="$OUT/$2"; shift 2; tools/first/game.sh "$D" 105 --only=firstfilm --of=assassin --heroesfirst=${FIRST:-1} --paintedmoves=1 --hordes=0 --plan=three --act=check --floor=floor6 --spot=59,107 --kinds=skeleton --large=qgolem --moves="$MV" "$@" > "$D.out" 2>&1; }
mkdir -p "$OUT"
run "taps,taps walking,struck" a "$@" & run "hold,hold with marks,hold; nobody,chain" b "$@" & run "storm,roll,roll turned" c "$@" & wait
grep -hE "^TRIED|SCRIPT ERROR" "$OUT"/{a,b,c}/log | cut -c1-460
