#!/bin/bash
# THE GAME RUN FOR A LOOK OR A CHECK, and stopped as soon as it cannot come to anything:  tools/first/game.sh <out dir> <seconds at most> [the game's own flags]
# LAYING=<files of the level> (floor4v4): the same laying of it each time, else the game deals one by chance.
# Each script of godot/scripts/first is read through first; a script error while it loads, or QUIT in the log, ends the run at once. Its log: <out dir>/log. MOVIE=<file.avi>: filmed as well.
OUT=$(realpath -m "$1"); MOST=$2; shift 2; mkdir -p "$OUT"; cd "$(dirname "$0")/../../godot" || exit 1
# (only those changed since they were last read through without an error, four at a time)
READ=${TMPDIR:-/tmp}/first_read_$(pwd | md5sum | cut -c1-8); mkdir -p "$READ"
one() { k="$READ/$(md5sum < "$1" | cut -c1-32)"; [ -e "$k" ] && return; B=$(XDG_DATA_HOME=$2/x_$(basename "$1" .gd) godot --headless --path . --check-only --script "res://$1" 2>&1 | grep -E "Parse Error|Compile Error" | head -3); rm -rf "$2/x_$(basename "$1" .gd)"; if [ -n "$B" ]; then echo "$1: $B"; else touch "$k"; fi; }
export -f one; export READ
BAD=$(ls scripts/first/*.gd | xargs -P 4 -I{} bash -c 'one {} '"$OUT"); [ -n "$BAD" ] && { echo "$BAD"; exit 1; }
WS_LAYING=${LAYING:-floor4v4} XDG_DATA_HOME=$OUT/x timeout "$MOST" xvfb-run -a godot --path . --rendering-driver opengl3 --resolution 1266x585 --fixed-fps 30 ${MOVIE:+--write-movie "$MOVIE"} -- --shots="$OUT" --phone=1266x585 --touch=1 "$@" > "$OUT/log" 2>&1 &
RUN=$!
while kill -0 $RUN 2>/dev/null; do
  sleep 1
  if grep -qE "SCRIPT ERROR: Parse Error|Failed to load script|Nonexistent function 'new'" "$OUT/log"; then pkill -TERM -P $RUN; sleep 1; kill $RUN 2>/dev/null; break; fi
done
wait $RUN 2>/dev/null
grep -E "SCRIPT ERROR" -A2 "$OUT/log" | head -${ERRORS:-12}
grep -E "^CHECK |^FIRST |^FILM |^ENDS |^STILLS |^ANSWERS |^SPOT |^TRY " "$OUT/log"
