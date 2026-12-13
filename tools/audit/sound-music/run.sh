#!/usr/bin/env bash
# Audit: one run of the game's own audit check (godot/scripts/check_audit_sound.gd, on the audit/sound-music branch only).
#   tools/audit/sound-music/run.sh <work dir, absolute> <name> <part> <place> [more game args...]
# Its log: <work dir>/<name>/log.txt; its AUDITSND lines: <work dir>/<name>/audit.txt.
set -uo pipefail
ROOT="$(cd "$(dirname "$0")/../../.." && pwd)"
W="$1/$2"; mkdir -p "$W/data" "$W/shots"
XDG_DATA_HOME="$W/data" timeout "${AUDIT_TIMEOUT:-900}" xvfb-run -a godot --path "$ROOT/godot" --rendering-driver opengl3 --fixed-fps 30 \
  ${AUDIT_GODOT_ARGS:-} -- --only=auditsound --part="$3" --place="$4" --shots="$W/shots" --phone=1266x585 --touch=1 "${@:5}" > "$W/log.txt" 2>&1
grep "^AUDITSND" "$W/log.txt" > "$W/audit.txt"
grep -E "SCRIPT ERROR|ERROR:" "$W/log.txt" | sort | uniq -c | sort -rn | head -20 > "$W/errors.txt"
