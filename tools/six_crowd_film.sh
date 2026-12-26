#!/bin/bash
# One of the six (or an old one) in a real crowd, filmed bare with its sound (godot/scripts/film_six_crowd.gd): tools/six_crowd_film.sh <hero> <out dir> [game flags: --floors=6 --shape=ring --spot=x,y --size=50]
#   THE ASSASSIN ON THE BLEACHING FIELDS, the take that was chosen: tools/six_crowd_film.sh assassin <out dir> --fields=1 --floors=13 --seeds=1 --guests=floor2v3 --sun=1 --spot=40.5,84 --size=50 --take=2 --off=20 --second=14 --stalk=47.1,76.8
#   KEEP=<dir>: the raw film and the log stay there
WHO=$1; OUT=$(realpath -m "$2"); shift 2; HERE=$(cd "$(dirname "$0")/.." && pwd); RUN=${KEEP:-$(mktemp -d)}; mkdir -p "$OUT" "$RUN"; RUN=$(realpath "$RUN")
NEW="--heroes6=1 --heroes6open=1 --swipeholdall=1 --warrioranew=1 --warriormoves=1 --paintedmoves=1 --rangeranew=1 --mageanew=1 --brawleranew=1 --tinkereranew=1 --tinkturrets=1 --demonhero=1 --swipetrue=1 --fireanew=1 --cardstrue=1 --talentstrue=1 --heroedge=1 --crowdblows=1 --heroglowbehind=1 --placesanew=all --newfights=done --deadanew=1 --cultanew=1 --mountainsmall=1 --mountaintwo=1 --dancersanew=1 --citysmall=1 --citytwo=1 --palacesmall=1 --palaceguards=1 --smalltrolls=1 --itemsanew=1 --bossintros=0 --hordes=1 --crowdpace=0"
cd "${PROJECT:-$HERE/godot}"
[ -e override.cfg ] || printf '[display]\nwindow/size/viewport_width=1266\nwindow/size/viewport_height=584\n' > override.cfg
timeout 900 xvfb-run -a godot --path . --rendering-driver opengl3 --resolution 1266x585 --fixed-fps 30 --write-movie "$RUN/f.avi" -- \
  --only=heroes6 --part=crowdfilm --cls=$WHO --who=$WHO $NEW "$@" --shots="$RUN" --phone=1266x585 --touch=1 > "$RUN/log.txt" 2>&1
pgrep -f "part=crowdfilm" > /dev/null || rm -f override.cfg
grep -E "^FILM |SCRIPT ERROR|Parse Error|^CROWD WRONG" "$RUN/log.txt" | cut -c1-300
[ -s "$RUN/f.avi" ] && python3 "$HERE/tools/hero_film_cut.py" "$RUN" "$OUT" "$WHO"
