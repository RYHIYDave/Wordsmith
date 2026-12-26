#!/bin/bash
# THE WAY THROUGH, FILMED (godot/scripts/check_portal_fall.gd `--film=1`): tools/portal_fall_film.sh <dir> <hero> <level:card> <out.mp4> <flags of the game as it is played>
# One playing, its pictures kept by the game's own frames, its sound with them; then the two pieces of it joined (tools/portal_play_film.py cut). GAME=<a frozen copy>.
D=$(realpath -m "$1"); cls=$2; to=$3; out=$4; shift 4; R=$(cd "$(dirname "$0")/.." && pwd); mkdir -p "$D"; rm -f "$D"/fr_*.jpg
XDG_DATA_HOME=$(mktemp -d) timeout 900 xvfb-run -a godot --rendering-driver opengl3 --write-movie "$D/sound.avi" --path "${GAME:-$R/godot}" --fixed-fps 30 -- --only=portalfall --portalrun=1 --film=1 \
  --phone=1266x585 --touch=1 --splash=0 --cls=$cls --levels=$to --least=${LEAST:-1.1} --shots="$D" "$@" > "$D/log.txt" 2>&1
grep -a "PORTALFALL\|SCRIPT ERROR" "$D/log.txt"
at() { grep -a "PORTALFALL MARK $1 " "$D/log.txt" | awk '{print $NF / 30}'; }
lv=${to%%:*}; "$R/tools/portal_play_film.py" cut "$D" "$out" "$(at "falls $lv" | awk '{print $1 - 2.4}')-$(at "cut $lv")" "$(at "light $lv")-$(at "end $lv")"
