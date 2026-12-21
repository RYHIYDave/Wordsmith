#!/bin/bash
# A boss's entrance filmed the game's own way, and its films and sheets made (BOSS INTROS):
#   tools/boss_intro_film.sh <kind> <out dir> [more game flags, e.g. --unfintro=1] [--retry] [-- name]
# For the Unfinished the hero walks in without --touch (with --touch=1 he never walks in). --retry (the Unfinished only): his retry
# filmed instead: after his first opening the hero falls, "Fight again", and walks in again (check_boss_intro.gd _uf_retry_film).
# The game is run with --bossintros=1 (its entrance on), the check `--only=bossintro --bosskind=<kind>` in film mode, Godot's own
# --write-movie for the sound; then tools/boss_intro_film.py. Needs the project imported (godot --headless --path godot --import).
set -e
KIND=$1; OUT=$2; shift 2
NAME=$KIND
EXTRA=()
TOUCH=(--touch=1)
[ "$KIND" = "unfinished" ] && TOUCH=()
while [ $# -gt 0 ]; do
  if [ "$1" = "--" ]; then NAME=$2; shift 2; continue; fi
  if [ "$1" = "--retry" ]; then export WS_BOSSINTRO_UFRETRY=1; shift; continue; fi
  EXTRA+=("$1"); shift
done
ROOT=$(cd "$(dirname "$0")/.." && pwd)
RUN=$(mktemp -d)
cd "$ROOT/godot"
WS_BOSSINTRO_FILM=1 timeout 900 xvfb-run -a godot --path . --rendering-driver opengl3 --fixed-fps 30 --write-movie "$RUN/$NAME.avi" -- \
  --only=bossintro --bosskind="$KIND" --bossintros=1 "${EXTRA[@]}" --shots="$RUN" --phone=1266x585 "${TOUCH[@]}" > "$RUN/film.log" 2>&1 || true
grep -E "^BOSSINTRO [0-9]+|BOSSINTRO:|SCRIPT ERROR" "$RUN/film.log" || true
ON=$(grep -oE "^BOSSINTRO BARS -?[0-9]+ -?[0-9]+" "$RUN/film.log" | tail -1 | awk '{print $3}')
OFF=$(grep -oE "^BOSSINTRO BARS -?[0-9]+ -?[0-9]+" "$RUN/film.log" | tail -1 | awk '{print $4}')
LONG=$(grep -oE "^BOSSINTRO LONG [0-9.]+" "$RUN/film.log" | tail -1 | awk '{print $3}')
if [ -z "$ON" ] || [ -z "$LONG" ]; then echo "no entrance filmed: see $RUN/film.log"; exit 1; fi
python3 "$ROOT/tools/boss_intro_film.py" "$RUN" "$NAME" "$ON" "$OFF" "$LONG" "$OUT"
echo "run kept in $RUN"
