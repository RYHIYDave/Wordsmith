#!/bin/bash
# THE GAME RUN FOR A LOOK OR A CHECK, and stopped as soon as it cannot come to anything:  tools/first/game.sh <out dir> <seconds at most> [the game's own flags]
# LAYING=<files of the level> (floor4v4): the same laying of it each time, else the game deals one by chance.
# Each script of godot/scripts/first is read through first; a script error while it loads, or QUIT in the log, ends the run at once. Its log: <out dir>/log. MOVIE=<file.avi>: filmed as well.
OUT=$(realpath -m "$1"); MOST=$2; shift 2; mkdir -p "$OUT"; cd "$(dirname "$0")/../../godot" || exit 1
for f in ${SKIPREAD:+none} $([ -z "$SKIPREAD" ] && ls scripts/first/*.gd); do [ -e "$f" ] || continue
  B=$(XDG_DATA_HOME=$OUT/x godot --headless --path . --check-only --script "res://$f" 2>&1 | grep -E "Parse Error|Compile Error" | head -3)
  [ -n "$B" ] && { echo "$f: $B"; exit 1; }
done
WS_LAYING=${LAYING:-floor4v4} XDG_DATA_HOME=$OUT/x timeout "$MOST" xvfb-run -a godot --path . --rendering-driver opengl3 --resolution 1266x585 --fixed-fps 30 ${MOVIE:+--write-movie "$MOVIE"} -- --shots="$OUT" --phone=1266x585 --touch=1 "$@" > "$OUT/log" 2>&1 &
RUN=$!
while kill -0 $RUN 2>/dev/null; do
  sleep 1
  if grep -qE "SCRIPT ERROR: Parse Error|Failed to load script|Nonexistent function 'new'" "$OUT/log"; then pkill -TERM -P $RUN; sleep 1; kill $RUN 2>/dev/null; break; fi
done
wait $RUN 2>/dev/null
grep -E "SCRIPT ERROR" -A2 "$OUT/log" | head -${ERRORS:-12}
grep -E "^CHECK |^FIRST |^FILM |^ENDS |^STILLS |^ANSWERS |^SPOT " "$OUT/log"
