#!/bin/bash
# THE NECROMANCER'S STILLS OUT OF THE GAME (godot/scripts/stills_raven.gd): tools/raven_stills.sh <prison|corn|gallery> <moves|walk|crowd|stand> <out dir> [more game flags]
# Her baked pictures have to be there and taken in first: npx tsx tools/heroes6_raven_bake.ts all <dir>; godot --headless --path godot --import
W=$1; P=$2; OUT=$(realpath -m "$3"); shift 3; HERE=$(cd "$(dirname "$0")/.." && pwd); mkdir -p "$OUT"
case $W in
  prison) ST="--floor=floor2 --laying=floor2v3 --way=128 --spot=${SPOT:-23.4,72.5} --kinds=${KINDS:-skeleton,archer}";;
  corn) ST="--floor=floor13 --spot=${SPOT:-48.5,94.5} --guests=floor2v3 --kinds=${KINDS:-skeleton,archer}";;
  gallery) ST="--floor=floor18 --spot=${SPOT:-136.5,46.5} --guests=floor2v3 --kinds=${KINDS:-skeleton,archer}";;
esac
NEW="--heroes6=1 --heroes6open=1 --raven=${RAVEN:-1} --swipeholdall=1 --warrioranew=1 --warriormoves=1 --paintedmoves=1 --rangeranew=1 --mageanew=1 --brawleranew=1 --tinkereranew=1 --tinkturrets=1 --demonhero=1 --swipetrue=1 --fireanew=1 --cardstrue=1 --talentstrue=1 --heroedge=1 --crowdblows=1 --heroglowbehind=1 --placesanew=all --newfights=done --deadanew=1 --cultanew=1 --mountainsmall=1 --mountaintwo=1 --dancersanew=1 --citysmall=1 --citytwo=1 --palacesmall=1 --palaceguards=1 --smalltrolls=1 --itemsanew=1 --bossintros=0"
cd "$HERE/godot"
[ -e override.cfg ] || printf '[display]\nwindow/size/viewport_width=1266\nwindow/size/viewport_height=584\n' > override.cfg
timeout 600 xvfb-run -a godot --path . --rendering-driver opengl3 --resolution 1266x585 --fixed-fps 30 -- --only=ravenstills --scene=stills --part=$P --cls=necromancer $NEW $ST "$@" --shots="$OUT" --phone=1266x585 --touch=1 > "$OUT/log.txt" 2>&1
pgrep -f "only=ravenstills" > /dev/null || rm -f override.cfg
grep -E "^STILL |^FILM |SCRIPT ERROR|Parse Error|^NOTE" "$OUT/log.txt" | cut -c1-200 | sort | uniq -c | sort -k3,3 | tail -${LINES_:-60}
