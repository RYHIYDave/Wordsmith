#!/bin/bash
# THE FINISHED BOSSES, FOUGHT FROM FAR: tools/ranged_runs.sh <dir> <hand> [bosses; none: the twelve]
#   hand: far (he keeps six to eight tiles off: godot/scripts/check_ranged_hand.gd) | watch (the check's own hand, up close, the same things written down) |
#         stand (set down at ten spots of the hall, one after another) | still (pictures of each sign at half its warning, on a screen of its own)
# Each by the check his fight already has (tools/new_fights.sh), which sets it up and ends it. CLS="ranger mage", N fights each (6), JOBS at once (4; six run out of memory).
# FROM: the first fight's number (1).
# A log a boss, hero and part: <dir>/<hand>_<boss>_<hero>_<part>.log, with a line RANGED {...} a fight.
OUT=$(realpath -m "$1"); HAND=$2; shift 2; cd "$(dirname "$0")/.."; mkdir -p "$OUT"
BOSSES=${*:-warden headsman stoker chained amalgam unfinished queen stag ratking princess king moth}
export WS_OPEN=1 OUT HAND FILM N=${N:-6} EACH=${EACH:-3} MORE SECS
one() {
  k=$1; c=$2; s=$3; n=$4   # (boss, hero, the first fight's number, how many in this run of the game)
  L="$OUT/${HAND}_${k}_${c}_$s.log"; [ -n "$SKIP" ] && grep -q '^RANGED {' "$L" 2>/dev/null && return
  F="--shots=$OUT --phone=1266x585 --touch=1 --newfights=$k --rangedhand=$HAND --each=$EACH --from=$((s - 1)) $MORE"
  export XDG_DATA_HOME="$OUT/data/${HAND}_${k}_${c}_$s"; mkdir -p "$XDG_DATA_HOME"
  if [ "$HAND" = still ]; then H="timeout ${SECS:-1500} xvfb-run -a godot --path godot --rendering-driver opengl3 --fixed-fps 30 -- $F"
  else H="timeout ${SECS:-1500} godot --headless --path godot --fixed-fps 30 -- $F"; fi
  # (FILM=1: on a screen of its own, every picture kept: <dir>/f_<boss>_<hero>/, and its sound beside: <boss>_<hero>.avi)
  [ -n "$FILM" ] && { mkdir -p "$OUT/f_${k}_$c"; rm -f "$OUT/f_${k}_$c"/*; H="timeout ${SECS:-1500} xvfb-run -a godot --path godot --rendering-driver opengl3 --fixed-fps 30 --write-movie $OUT/${k}_$c.avi -- $F --film=$OUT/f_${k}_$c"; }
  seq=$(seq $s $((s + n - 1)))
  case $k in
    warden) WS_WF_CLS=$c WS_WF_SEEDS="$(echo $seq)" WS_WF_PLAYERS=good $H --only=wardenfight;;
    headsman) $H --only=headsmanfight --what=fights --heroes=$c --players=good --n=$n --seed=$((s * 17));;
    unfinished) $H --only=unfinishedfight --what=fights --heroes=$c --players=good --n=$n --seed=$((s * 17));;
    chained) for q in $seq; do $H --only=chainedfight --what=play --cls=$c --hand=good --secs=150 --bossintros=0 --seed=$((q * 17)); done;;
    stoker) for q in $seq; do $H --only=stokeranew --what=fight --cls=$c --secs=150 --bossintros=0 --stokerarrives=0 --seed=$((q * 17)); done;;
    amalgam) WS_PROFILE_CLS=$c WS_AM_FIGHTS=$n WS_AM_HANDS=middling $H --only=amalgamdeadly --boss=amalgam --bossintros=0;;
    princess) WS_PROFILE_CLS=$c WS_RK_FIGHTS=$n WS_RK_HAND=middling $H --only=princessdeadly --boss=princess --princessintro=0;;
    ratking) $H --only=ratkingfight --what=hard --cls=$c --hand=middling --fights=$n --bossintros=0;;
    moth) $H --only=mothanew --what=hard --cls=$c --hand=middling --fights=$n --bossintros=0;;
    king) WS_PROFILE_CLS=$c WS_RK_FIGHTS=$n $H --only=ratkingdeadly --boss=gking --hands=middling --bossintros=0;;
    *) WS_PROFILE_CLS=$c WS_RK_FIGHTS=$n $H --only=ratkingdeadly --boss=$k --hands=middling --bossintros=0;;
  esac > "$L" 2>&1
  echo "$HAND $k $c $s: $(grep -c '^RANGED {' "$L") fights, script errors $(grep -c 'SCRIPT ERROR' "$L")"
}
export -f one; export SKIP
for k in $BOSSES; do for c in ${CLS:-ranger mage}; do echo "$k $c ${FROM:-1} $N"; done; done | xargs -P "${JOBS:-4}" -L1 bash -c 'one "$0" "$1" "$2" "$3"' | tee -a "$OUT/$HAND.txt"
