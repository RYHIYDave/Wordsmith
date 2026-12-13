#!/bin/bash
# THE LAUNCH AUDIT: each class's level select test hero, made anew for each floor, plays the floor with the autopilot at the game's
# own monster life (WS_AUTORUN_LIFE=1) for WS_AUTORUN_CAP seconds: his kill times by rank, the blows on him, the kinds' moves.
# tools/audit/run_dps.sh <outdir> "<floors>" <class> [<class> ...]
OUT=$1; FLOORS=$2; shift 2
for c in "$@"; do
  for f in $FLOORS; do
    X=$(mktemp -d)
    XDG_DATA_HOME=$X WS_AUDIT_TRIAL=1 WS_AUTORUN_FROM=$f WS_AUTORUN_TO=$f WS_AUTORUN_LIFE=1 WS_AUTORUN_CAP=${CAP:-120} timeout 2400 godot --headless --path godot --fixed-fps 30 -- --only=audit_curve --cls=$c --shots=$X --phone=1266x585 --touch=1 > $OUT/log_dps_${c}_f$f.txt 2>&1
    cp $X/curve_$c.txt $OUT/dps_${c}_f$f.txt 2>/dev/null
    echo "DPS $c $f exit $?" >> $OUT/dps_done.txt
    rm -rf $X
  done
done
