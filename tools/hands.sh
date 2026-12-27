#!/bin/bash
# WHO WINS (check_ratking_deadly.gd and its like), many fights in one process: tools/hands.sh <out dir> <level:card> ...   CLS="warrior mage cleric" HANDS=middling,never N=2 FROM=0 JOBS=2 GAME=<a frozen copy>
# Real heroes (WS_REAL=1), one life a fight. For the bosses check_boss_profile.gd reads (the Headsman, the Stoker, the Unfinished, the Chained One, the Warden have checks of their own: tools/portal_fair.sh). Then tools/hands.py <dir>.
OUT=$(realpath -m "$1"); shift; mkdir -p "$OUT"; ROOT=$(cd "$(dirname "$0")/.." && pwd); export OUT GAME=${GAME:-$ROOT/godot} HANDS=${HANDS:-middling} N=${N:-2} FROM=${FROM:-0} MORE WS_REAL=${WS_REAL:-1} WS_FIRST_FALL=1 WS_PROFILE_CLS="${CLS:-warrior mage cleric}"
one() { local n=${1%%:*} c=${1##*:} X L; X=$(mktemp -d); L=$OUT/${c}_${n}_${HANDS/,/+}_$FROM.txt
  declare -A B=([ossuary]=amalgam [ledge]=queen [canyon]=cantor [pinewood]=stag [tusk]=warchief [gate]=crier [sewers]=ratking [millrace]=scraper [ward]=physician [garden]=princess [masque]=prince [gallery]=gqueen [keep]=gking [lair]=fleshmancer [fen]=eye [archive]=censor [tower]=moth)
  case $c in ossuary) O=amalgamdeadly;; garden) O=princessdeadly;; ward) O=physiciandeadly;; gallery) O=gqueendeadly;; *) O=ratkingdeadly;; esac
  WS_LEVEL=$n WS_CARD=$c WS_RK_FIGHTS=$N WS_AM_FIGHTS=$N WS_AM_HANDS="${HANDS//,/ }" XDG_DATA_HOME=$X timeout ${SECS:-900} godot --headless --path "$GAME" --fixed-fps 30 -- --only=$O --boss=${B[$c]} --hands=$HANDS --from=$FROM --princessintro=0 --shots="$OUT" --phone=1266x585 --touch=1 $MORE > "$L" 2>&1; rm -rf "$X"; }
export -f one
for f in "$@"; do echo "$f"; done | xargs -P ${JOBS:-2} -L1 bash -c 'one $0'
