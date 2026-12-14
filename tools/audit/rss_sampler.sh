#!/bin/bash
# AUDIT ONLY: every 60 s, each audit run's process memory (resident, MB) and the last floor its log names.
OUT=${OUT:-/tmp/claude-0/s/746018829316/scratchpad/runs}
while true; do
  for p in $(pgrep -f "^godot --path .*--shots="); do
    run=$(tr '\0' ' ' < /proc/$p/cmdline | grep -o "shots=[^ ]*" | sed 's|.*/||')
    rss=$(awk '/VmRSS/{print int($2/1024)}' /proc/$p/status 2>/dev/null)
    last=$(grep -h "^AUDIT\|^LONGAUDIT visit" $OUT/$run/log.txt 2>/dev/null | tail -1 | cut -c1-60)
    echo "$(date +%H:%M) $run $rss MB | $last"
  done
  sleep 60
done
