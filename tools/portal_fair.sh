#!/bin/bash
# HOW HARD THE PORTAL'S PLACES ARE AS LOW LEVELS (godot/scripts/portal_run.gd), nobody looking: tools/portal_fair.sh <dir> way|boss [card ...; none: all]
#   way   from the first step till the boss is awake (check_portal_fair.gd)
#   boss  his fight to its end, by his own check: the finished new fights (anew.gd DONE), today's for the rest (OLD=1: today's for all of them)
# LEVELS ("2 3 4"), CLS ("warrior mage ranger"), HANDS ("middling careless"), JOBS at once (4), TURN (another throw of the dice). A log each; then tools/portal_fair.py <dir>.
# WS_REAL=1: the hero is one who has played his way there (tools/real_hero.sh), not the one made for the level: since 26 Dec 2026 everything is measured with him. WS_FIRST_FALL=1: one life a fight.
# HANDS: middling (dodges a move 0.6 s after its sign), good (0.3 s; the new fights that have checks of their own know only the first), careless (never dodges); who stands still: tools/hits.sh.
# KEEP=1: what has been measured is left as it is (one stopped halfway goes on).
# GAME: another copy of godot/ to run (a frozen one, so that work can go on beside it: tools/freeze.sh <dir>).
OUT=$(realpath -m "$1"); PH=$2; shift 2; cd "$(dirname "$0")/.."; mkdir -p "$OUT"
N=${*:-prison yard pit furnace ossuary quarry ledge canyon pinewood gate sewers millrace ward garden masque gallery keep}
export GAME=${GAME:-$PWD/godot} OUT PH OLD TURN=${TURN:-0} MORE KEEP
one() {
  f=$1; n=$2; c=$3; hand=$4; L="$OUT/${PH}_${f}_n${n}_${c}_${hand}_${TURN}.log"
  # (KEEP=1: a log that has its end is not run again)
  [ -n "$KEEP" ] && grep -qE '^(PORTALFAIR|RKDEADLY|AMDEADLY|PFDEADLY) [{]|^[HU]FIGHT [a-z]+ [a-z]+: [0-9]+ s|^CHAINEDFIGHT DONE|^STOKERFIGHT .*(FELL|DEAD|time); |^WARDENFIGHT .*(won|NOT WON) in' "$L" 2>/dev/null && return
  export XDG_DATA_HOME="$OUT/data_${PH}_${f}_${n}_${c}_${hand}"
  F="--shots=$OUT --phone=1266x585 --touch=1 $([ -n "$OLD" ] || echo --newfights=done) $MORE"
  G="timeout ${SECS:-900} godot --headless --path $GAME --fixed-fps 30 --"
  if [ "$PH" = way ]; then $G --only=portalfair --portalrun=1 --fair=$n:$f --cls=$c --hand=$hand --till=boss --turn=$TURN $F > "$L" 2>&1
  else
    P=$([ $hand = careless ] && echo careless || echo good); Q=$([ $hand = careless ] && echo never || echo $hand)
    export WS_LEVEL=$n WS_CARD=$f WS_PROFILE_CLS=$c WS_RK_FIGHTS=1 WS_AM_FIGHTS=1 WS_RK_HAND=$Q WS_AM_HANDS=$Q
    old() { $G --only=ratkingdeadly --boss=$1 --hands=$Q --turn=$TURN $F; }
    case "$f$OLD" in
      prison) WS_WF_CLS=$c WS_WF_SEEDS=1 WS_WF_PLAYERS=$P $G --only=wardenfight $F;;
      yard) $G --only=headsmanfight --what=fights --heroes=$c --players=$P --n=1 $F;;
      pit) $G --only=chainedfight --what=play --cls=$c --hand=$P --secs=150 --bossintros=0 --seed=$((7+TURN)) $F;;
      furnace*) $G --only=stokeranew --what=fight --cls=$c --secs=150 --seed=$((7+TURN)) --hands=$([ $hand = careless ] && echo none) $F;;
      ossuary*) $G --only=amalgamdeadly --boss=amalgam $F;;
      quarry) $G --only=unfinishedfight --what=fights --heroes=$c --players=$P --n=1 $F;;
      garden) $G --only=princessdeadly --boss=princess --princessintro=0 $F;;
      *) declare -A B=([prison1]=warden [yard1]=headsman [pit1]=chained [ossuary1]=amalgam [quarry1]=unfinished [garden1]=princess [ledge]=queen [canyon]=cantor [pinewood]=stag [gate]=crier
           [sewers]=ratking [millrace]=scraper [ward]=physician [masque]=prince [gallery]=gqueen [keep]=gking); b=${B[$f$OLD]}; old ${b:-${B[$f]}};;
    esac > "$L" 2>&1
  fi
  rm -rf "$XDG_DATA_HOME"
}
export -f one
for f in $N; do for n in ${LEVELS:-2 3 4}; do for c in ${CLS:-warrior mage ranger}; do for h in ${HANDS:-middling careless}; do echo $f $n $c $h; done; done; done; done | xargs -P "${JOBS:-4}" -L1 bash -c 'one $0 $1 $2 $3'
