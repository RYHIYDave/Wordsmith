#!/bin/bash
# THE WAY THROUGH, FILMED (godot/scripts/check_portal_fall.gd `--film=1`): tools/portal_fall_film.sh <dir> <hero> <level:card,level:card> <out.mp4> <flags of the game as it is played>
# Into the first level and home, then into the second: one playing, sixty pictures a second by the game's own frames, its sound with them; then its three pieces joined
# (tools/portal_play_film.py cut). GAME=<a frozen copy>.
D=$(realpath -m "$1"); cls=$2; to=$3; out=$4; shift 4; R=$(cd "$(dirname "$0")/.." && pwd); mkdir -p "$D"; rm -f "$D"/fr_*.jpg
XDG_DATA_HOME=$(mktemp -d) timeout 1500 xvfb-run -a godot --rendering-driver opengl3 --write-movie "$D/sound.avi" --path "${GAME:-$R/godot}" --fixed-fps 60 -- --only=portalfall --portalrun=1 --film=1 \
  --phone=1266x585 --touch=1 --splash=0 --cls=$cls --levels=$to --least=${LEAST:-0.7} --shots="$D" "$@" > "$D/log.txt" 2>&1
grep -a "PORTALFALL\|SCRIPT ERROR" "$D/log.txt"
at() { grep -a "PORTALFALL MARK $1 " "$D/log.txt" | awk -v by="$2" '{print $NF / 60 + by}'; }
a=${to%%:*}; b=${to#*,}; b=${b%%:*}
FPS=60 "$R/tools/portal_play_film.py" cut "$D" "$out" "$(at "falls $a" -1.6)-$(at "there $a" 1.2)" "$(at "falls home $a" -1.2)-$(at "home $a" 1.6)" "$(at "falls $b" -1.6)-$(at "there $b" 1.3)"
