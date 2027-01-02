#!/bin/bash
# A CROWD THAT BURNS (godot/scripts/first/film_burning.gd): 3, then 12, then 30 enemies alight:  tools/first/burning_film.sh <out.mp4> demon|warrior|<hero> [more flags]
#   STILLS="2.5 11": as tools/first/demon_film.sh, which makes the film. COST=1: no film, the script time a picture.
OUT=$1; WHO=$2; shift 2; HERE=$(realpath "$(dirname "$0")")
case $WHO in demon) F="--cls=demon";; *) F="--cls=$WHO --words=fire --fireanew=1";; esac
[ -n "$COST" ] && exec "$HERE/game.sh" "$OUT.cost" 560 --only=firstfilm --plan=three --floor=floor6 --spot=60,77 --kinds=skeleton --large=qgolem --hordes=0 --paintedmoves=1 --demonhero=1 --heroesfirst=demon $F --of=burning --act=cost "$@"
OF=burning exec "$HERE/demon_film.sh" "$OUT" $F "$@"
