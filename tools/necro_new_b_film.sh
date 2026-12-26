#!/bin/bash
# The Necromancer designed new, in the running game with everything new on (godot/scripts/film_necro.gd).
#   tools/necro_new_b_film.sh <out dir> <floor> [more game flags]            pictures (--part=page, --part=crowd, --spots=8)
#   MOVIE=1 tools/necro_new_b_film.sh <out dir> <floor> --part=all           a film with its sound: <out dir>/film.mp4
OUT=$(realpath -m "$1"); FLOOR=$2; shift 2; mkdir -p "$OUT"; HERE=$(cd "$(dirname "$0")/.." && pwd); cd "$HERE/godot"; export XDG_DATA_HOME="$OUT/data"
FLAGS=$("$HERE/tools/all_on.sh" flags)
A="--path . --rendering-driver opengl3 --resolution 1266x585 --fixed-fps 30"
B="-- --only=necrofilm --cls=necromancer --necronew=1 $FLAGS --floor=$FLOOR --shots=$OUT --phone=1266x585 --touch=1 $*"
if [ -n "$MOVIE" ]; then
  timeout ${SECS:-900} xvfb-run -a godot $A --write-movie "$OUT/f.avi" $B > "$OUT/log" 2>&1
else timeout ${SECS:-600} xvfb-run -a godot $A $B > "$OUT/log" 2>&1; fi
grep -E "^FILM |SCRIPT ERROR|^SHOWN|^OWN|^SPOT|Parse Error|Resource file not found" "$OUT/log" | cut -c1-260 | head -${LINES_:-40}
