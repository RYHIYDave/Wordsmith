#!/bin/bash
# THE FILM OF THE GREAT JOIN (godot/scripts/film_join.gd): tools/join_film.sh <out dir> <name> <what: on | off> <flags of film_join.gd ...>
# One part as one .avi and its log; the parts are cut and put together by hand (their FROM and TO are in the log).
OUT=$(realpath -m "$1"); NAME=$2; WHAT=$3; shift 3; mkdir -p "$OUT"; HERE=$(cd "$(dirname "$0")/.." && pwd)
P=${PROJECT:-$HERE/godot}; [ "$WHAT" = on ] && NEW=$("$HERE/tools/all_on.sh" flags) || NEW="--testpage=1"
# (the picture as large as the film: a file of its own beside the project, gone afterwards)
printf '[display]\nwindow/size/viewport_width=1266\nwindow/size/viewport_height=584\n' > "$P/override.cfg"; trap 'rm -f "$P/override.cfg"' EXIT
XDG_DATA_HOME=$(mktemp -d) timeout ${SECS:-900} xvfb-run -a godot --path "$P" --rendering-driver opengl3 --resolution 1266x585 --fixed-fps 30 --write-movie "$OUT/$NAME.avi" -- \
  --only=joinfilm $NEW "$@" --shots="$OUT" --phone=1266x585 --touch=1 --splash=0 > "$OUT/$NAME.log" 2>&1
grep -aE "^(FROM|FIGHT|TO) |SCRIPT ERROR|SHADER ERROR" "$OUT/$NAME.log"
