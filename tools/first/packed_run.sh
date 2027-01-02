#!/bin/bash
# The packed game of tools/first/packed.sh run for a look or a check:   tools/first/packed_run.sh <dir> <out dir> <the game's own flags>     its log: <out dir>/log
D=$(realpath "$1"); OUT=$(realpath -m "$2"); shift 2; mkdir -p "$OUT/e"; cd "$OUT/e"
G=(--main-pack "$D/game.pck"); [ -d "$D/t/godot" ] && [ ! -e "$D/game.pck" ] && G=(--path "$D/t/godot")
WS_LAYING=${LAYING:-floor4v4} XDG_DATA_HOME=$OUT/x timeout "${MOST:-280}" xvfb-run -a godot "${G[@]}" --rendering-driver opengl3 --resolution 1266x585 --fixed-fps 30 -- --shots="$OUT" --phone=1266x585 --touch=1 "$@" > "$OUT/log" 2>&1
rm -rf "$OUT/e" "$OUT/x"; grep -E "SCRIPT ERROR|Failed loading|No loader|Cannot open|^ERROR: .*res://" -A1 "$OUT/log" | sort | uniq -c | sort -rn | head -12; grep -E "^CHECK |^TRY |^FIRST |GREYWATCH GREY" "$OUT/log"
