#!/bin/bash
# HOW HARD THE PORTAL'S PLACES ARE AS LOW LEVELS (godot/scripts/portal_run.gd), nobody looking: tools/portal_fair.sh <dir> way|boss [place ...; none: all sixteen]
#   way   from the first step till the boss is awake (check_portal_fair.gd)
#   boss  his fight to its end, by his own check: the finished new fights (anew.gd DONE), today's for the rest (OLD=1: today's for all; and the Turnkey, the
#         Stoker, the Chieftain and the Wolf by the way)
# GAME: another copy of godot/ to run (a frozen one, so that work can go on beside it: tools/freeze.sh <dir>).
# LEVELS ("2 3 4"), CLS ("warrior mage ranger"), HANDS ("middling careless"), JOBS at once (4), TURN (another throw of the dice). A log each; then tools/portal_fair.py <dir>.
OUT=$(realpath -m "$1"); PH=$2; shift 2; cd "$(dirname "$0")/.."; mkdir -p "$OUT"
N=${*:-1 2 3 4 6 7 8 9 11 12 13 14 16 17 18 19}
export GAME=${GAME:-$PWD/godot} OUT PH OLD TURN=${TURN:-0} MORE
one() {
  f=$1; n=$2; c=$3; hand=$4; L="$OUT/${PH}_f${f}_n${n}_${c}_${hand}_${TURN}.log"
  export XDG_DATA_HOME="$OUT/data_${PH}_${f}_${n}_${c}_${hand}"
  F="--shots=$OUT --phone=1266x585 --touch=1 $([ -n "$OLD" ] || echo --newfights=done) $MORE"
  G="timeout ${SECS:-900} godot --headless --path $GAME --fixed-fps 30 --"
  if [ "$PH" = way ]; then $G --only=portalfair --portalrun=1 --fair=$n:$f --cls=$c --hand=$hand --till=boss --turn=$TURN $F > "$L" 2>&1
  else
    P=$([ $hand = middling ] && echo good || echo careless); Q=$([ $hand = middling ] && echo middling || echo never)
    export WS_LEVEL=$n WS_PROFILE_CLS=$c WS_RK_FIGHTS=1 WS_AM_FIGHTS=1 WS_RK_HAND=$Q WS_AM_HANDS=$Q
    old() { $G --only=ratkingdeadly --boss=$1 --hands=$Q $F; }
    case "$f$OLD" in
      1) WS_WF_CLS=$c WS_WF_SEEDS=1 WS_WF_PLAYERS=$P $G --only=wardenfight $F;;
      2) $G --only=headsmanfight --what=fights --heroes=$c --players=$P --n=1 $F;;
      3) $G --only=chainedfight --what=play --cls=$c --hand=$P --secs=150 --bossintros=0 $F;;
      4) $G --only=amalgamdeadly --boss=amalgam $F;;
      6) $G --only=unfinishedfight --what=fights --heroes=$c --players=$P --n=1 $F;;
      16) $G --only=princessdeadly --boss=princess --princessintro=0 $F;;
      *) B=(x warden headsman chained amalgam x unfinished queen cantor stag x crier ratking scraper physician x princess prince gqueen gking); old ${B[$f]};;
    esac > "$L" 2>&1
  fi
  rm -rf "$XDG_DATA_HOME"
}
export -f one
for f in $N; do for n in ${LEVELS:-2 3 4}; do for c in ${CLS:-warrior mage ranger}; do for h in ${HANDS:-middling careless}; do echo $f $n $c $h; done; done; done; done | xargs -P "${JOBS:-4}" -L1 bash -c 'one $0 $1 $2 $3'
