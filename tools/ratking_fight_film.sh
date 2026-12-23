#!/bin/bash
# The giant Rat King's entrance running into his fight, and one whole fight of it (check_boss_profile.gd's good player), each filmed the
# game's own way with its sound:   tools/ratking_fight_film.sh <dir> [hero] ; makes <dir>/entrance.avi, fight_<hero>.avi and their logs.
set -e
OUT=$(realpath -m "$1"); CLS=${2:-warrior}; ROOT=$(cd "$(dirname "$0")/.." && pwd); mkdir -p "$OUT/shots"
cd "$ROOT/godot"
[ -e override.cfg ] && { echo "godot/override.cfg is there already"; exit 1; }
trap 'rm -f "$ROOT/godot/override.cfg"' EXIT
printf '[display]\nwindow/size/viewport_width=1266\nwindow/size/viewport_height=584\n' > override.cfg
G="xvfb-run -a godot --path . --rendering-driver opengl3 --fixed-fps 30"
export WS_RK_TRACE=1
[ "$3" = "fight" ] || WS_BOSSINTRO_FILM=1 timeout 900 $G --write-movie "$OUT/entrance.avi" -- --only=bossintro --bosskind=ratking --bossintros=1 --ratkingintro=1 --ratkinggiant=1 --shots="$OUT/shots" --phone=1266x585 --touch=1 > "$OUT/entrance.log" 2>&1 &
WS_PROFILE_CLS=$CLS WS_PROFILE_SIDES=on WS_PROFILE_PLAYERS=good timeout 900 $G --write-movie "$OUT/fight_$CLS.avi" -- --only=bossprofile --boss=ratking --ratkinggiant=1 --shots="$OUT/shots" --phone=1266x585 --touch=1 > "$OUT/fight_$CLS.log" 2>&1 &
wait
grep -hE "RATKING|BOSSINTRO (FRAME|LONG)|BOSSPROFILE   |SCRIPT ERROR" "$OUT/entrance.log" "$OUT/fight_$CLS.log" || true
