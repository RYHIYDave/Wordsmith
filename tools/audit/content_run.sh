#!/bin/bash
# Content audit (13 Dec 2026): one of the game's own checks, run as the audit ran it.
#   tools/audit/content_run.sh <check> [more godot args...]
# Its pictures in $OUT/<check>/, its log in $OUT/<check>.log; a save of its own (XDG_DATA_HOME).
set -u
OUT=${OUT:-/tmp/content_audit}
C=$1; shift
mkdir -p "$OUT/$C" "$OUT/xdg_$C"
cd "$(dirname "$0")/../.."
XDG_DATA_HOME="$OUT/xdg_$C" timeout ${TMO:-1500} xvfb-run -a godot --path godot --rendering-driver opengl3 --fixed-fps 30 -- \
  --only="$C" --shots="$OUT/$C" --phone=1266x585 --touch=1 "$@" > "$OUT/$C.log" 2>&1
echo "EXIT $? $C" >> "$OUT/$C.log"
