#!/bin/bash
# The free roll checked (godot/scripts/check_free_roll.gd), four runs of the game side by side: tools/free_roll_check.sh <part> <out dir> [game flags]
#   parts: plain, sheet, strength, words, items, told, shackles, round (no picture: --headless), strip_plain, turns, itemturns, itemcards, bigitems (pictures).   HEROES="warrior ranger": only those.   FPS=60: another number of pictures a second
PART=$1; OUT=$(realpath -m "$2"); shift 2; HERE=$(cd "$(dirname "$0")/.." && pwd); mkdir -p "$OUT"; cd "$HERE/godot"
NEW="--heroes6=1 --heroes6open=1 --swipeholdall=1 --warrioranew=1 --warriormoves=1 --paintedmoves=1 --rangeranew=1 --mageanew=1 --brawleranew=1 --tinkereranew=1 --tinkturrets=1 --tinkdragons=1 --demonhero=1 --swipetrue=1 --fireanew=1 --cardstrue=1 --talentstrue=1 --heroedge=1 --crowdblows=1 --heroglowbehind=1 --necronew=1 --deadanew=1 --cultanew=1 --bossintros=0"
[[ " strip_plain turns itemturns itemcards bigitems " == *" $PART "* ]] && RUN="xvfb-run -a godot --rendering-driver opengl3 --resolution 1266x585" || RUN="godot --headless"
# (a script that does not read: said at once, not after ten minutes)
[ -z "$QUICK" ] && E=$(timeout 100 godot --headless --path . --quit-after 2 2>&1 | grep -A1 "Parse Error\|Compile Error" | head -6); [ -n "$E" ] && echo "$E" && exit 1
A=(${HEROES:-warrior ranger mage tinkerer demon brawler necromancer assassin cannoneer gladiator cleric spellslinger}); rm -f "$OUT"/"$PART"_*.log
for i in 0 1 2 3; do
  W=""; for ((j=i;j<${#A[@]};j+=4)); do W="$W,${A[$j]}"; done; [ -z "$W" ] && continue
  timeout 590 $RUN --path . --fixed-fps ${FPS:-30} -- --only=freeroll --frpart=$PART --of=${W#,} $NEW "$@" --shots="$OUT" --phone=1266x585 --touch=1 > "$OUT/${PART}_$i.log" 2>&1 &
done; wait
grep -hE "^FREEROLL|^TURN|SCRIPT ERROR|Parse Error" "$OUT"/"$PART"_*.log | sort -k4 | uniq | cut -c1-600
