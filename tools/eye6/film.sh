#!/bin/bash
# A SEQUENCE OF HIM FILMED ALONE, from the game: tools/eye6/film.sh <out.mp4> <first s> <seconds> [the check's own flags, e.g. --intro=1 --secs=1]
# The picture as the phone has it, no buttons (--bare=1), its sound the game's own, brought to about -17 LUFS.
OUT=$1; FROM=$2; LONG=$3; shift 3; RUN=${WS_RUN:-$(mktemp -d)}; mkdir -p "$RUN"; cd "$(dirname "$0")/../.."
timeout ${WS_MAX:-900} xvfb-run -a godot --path godot --rendering-driver opengl3 --fixed-fps 30 --write-movie "$RUN/s.avi" -- --only=eyefeast --what=film --bare=1 --placesanew=10 --eyefight=1 --eyeanewintro=1 --shots="$RUN" --frames="$RUN/f" --phone=1266x585 --touch=1 "$@" > "$RUN/log.txt" 2>&1
grep -E "^FILM|SCRIPT ERROR|SHADER ERROR|Parse Error" "$RUN/log.txt" | head -20; echo "run in $RUN"
