#!/bin/bash
# THE ASSASSIN NOW AND NEW: one run in the game, bare, with its sound: tools/first/assassin_film.sh <0 now | 1 new> <run dir> [game flags]   (still pictures: --still=1 --each=1)
#   the raw film is <run dir>/f.avi, its log log.txt; tools/first/assassin_film_join.py lays the two one after the other
NEW=$1; RUN=$(realpath -m "$2"); shift 2; HERE=$(cd "$(dirname "$0")/../.." && pwd); mkdir -p "$RUN"
FLAGS="--heroes6=1 --heroes6open=1 --swipeholdall=1 --paintedmoves=1 --swipetrue=1 --heroedge=1 --crowdblows=1 --heroglowbehind=1 --deadanew=1 --cultanew=1 --placesanew=all --newfights=done --itemsanew=1 --bossintros=0 --hordes=1 --crowdpace=0"
MOVIE=(--write-movie "$RUN/f.avi"); case " $* " in *" --still=1 "*) MOVIE=();; esac
cd "$HERE/godot"
timeout ${LIMIT:-600} xvfb-run -a -s "-screen 0 1280x720x24" godot --path . --rendering-driver opengl3 --resolution 1266x585 --fixed-fps 30 "${MOVIE[@]}" -- \
  --only=heroes6 --part=firstfilm --cls=assassin --who=assassin --seeds=1 $FLAGS --heroesfirst=$NEW "$@" --shots="$RUN" --phone=1266x585 --touch=1 > "$RUN/log.txt" 2>&1
grep -E "^FILM |SCRIPT ERROR|Parse Error|^CROWD WRONG|at: .*first" "$RUN/log.txt" | sort | uniq -c | sort -rn | cut -c1-260 | head -${LINES_:-30}
