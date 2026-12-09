#!/bin/sh
# THE UNFINISHED MADE AGAIN, BAKED FOR THE GAME: every list of his painted from all eight sides (his wall's from in front only), what flies off him added, then laid on the game's sheets (tools/godot_bake_unfinished2.py). Two painters at a time.
#   sh tools/unfinished2_bake.sh [lists...]     (all of them if none named; /tmp/uf2b kept, a list painted again only if named)
set -e
OUT=/tmp/uf2b
ALL="idle walk attack die reel setOff halt stomp hurl rockslide fusedStand tearFree"
WANT=${*:-$ALL}
paint() {
  view=$1; list=$2
  case "$list" in fusedStand|tearFree) [ "$view" = front ] || return 0 ;; esac
  rm -rf $OUT/$view/$list
  npx --no-install tsx tools/unfinished2_film.ts $list $OUT/$view/$list $view > /dev/null 2>&1 || tsx tools/unfinished2_film.ts $list $OUT/$view/$list $view > /dev/null
  python3 tools/unfinished2_fx.py $OUT/$view/$list $view
}
# (his eight sides, each truly painted: his art rulebook's Monsters 9; SIDES=... to paint only some)
SIDES=${SIDES:-"front back toward frontL sideL backL away side"}
for list in $WANT; do
  set -- $SIDES
  while [ $# -gt 0 ]; do
    paint $1 $list &
    [ $# -gt 1 ] && paint $2 $list
    wait
    shift; [ $# -gt 0 ] && shift
  done
done
tsx tools/unfinished2_seen.ts $OUT
python3 tools/godot_bake_unfinished2.py $OUT godot/assets/monsters
# (what he throws and lays on the floor, his own: made again, 8 Dec 2026)
tsx tools/unfinished2_fx_pics.ts /tmp/uf2fx > /dev/null
python3 tools/godot_bake_unfinished2_fx.py /tmp/uf2fx godot/assets/fx
