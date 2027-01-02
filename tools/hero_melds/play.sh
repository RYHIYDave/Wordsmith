#!/bin/bash
# EVERY MELD PLAYED, each hero his twelfth of them, four runs at a time:  tools/hero_melds/play.sh <work dir> [turn=0] [heroes..]   (the import done before)
# -> <work dir>/<hero>.log; prints what is wrong, the count, and any error the engine named.
D=$1; T=${2:-0}; shift 2; W=${*:-warrior ranger mage brawler tinkerer demon necromancer assassin cannoneer gladiator cleric spellslinger}; R=$(cd "$(dirname "$0")/../.." && pwd); mkdir -p "$D"
echo $W | tr ' ' '\n' | xargs -P 4 -I{} sh -c "timeout ${SECS:-600} godot --headless --path $R/godot --fixed-fps 30 -- --shots=/tmp/hero_melds_shots --only=herowords --herowords=1 --heroes6=1 --demonhero=1 --part=melds --who={} --turn=$T $EXTRA > $D/{}.log 2>&1"
for w in $W; do grep -h "^MELD WRONG\|^MELDS\|^HEROWORDS" $D/$w.log || echo "$w: NO RESULT"; done | grep -v "fights\|DONE 0"
echo "errors: $(cat $D/*.log | grep -A2 '^SCRIPT ERROR\|^ERROR' | grep -v '^--' | grep 'SCRIPT ERROR\|at:' | sort | uniq -c | sort -rn | head -${ERR:-12})"
