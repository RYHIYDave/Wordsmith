#!/bin/bash
# THE LAUNCH AUDIT: every boss's fight run with the watcher (godot/scripts/audit/boss.gd), live switches ("on"), both players, the
# six classes; one boss after another. tools/audit/run_bosses.sh <outdir> <boss> [<boss> ...]
OUT=$1; shift
for b in "$@"; do
  X=$(mktemp -d)
  XDG_DATA_HOME=$X WS_PROFILE_SIDES=on timeout 7200 godot --headless --path godot --fixed-fps 30 -- --only=audit_boss --boss=$b --shots=$OUT --phone=1266x585 --touch=1 > $OUT/log_boss_$b.txt 2>&1
  echo "BOSS $b exit $?" >> $OUT/bosses_done.txt
  rm -rf $X
done
