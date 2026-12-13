#!/bin/bash
# AUDIT ONLY: run the jobs of a list (lines: name cls ENV=.. ENV=.. ENV=.. --trial=N) one by one, each once fewer than $PAR autopilot
# runs are going.
cd "$(dirname "$0")/../.."
while read -r name cls e1 e2 e3 tr; do
  while [ $(pgrep -fc "^godot --path .*--shots=[^ ]*/[ABE]2*_") -ge ${PAR:-4} ]; do sleep 20; done
  env "$e1" "$e2" "$e3" WS_TIMEOUT=14400 tools/audit/run_one.sh "$name" "$cls" 30 --only=audit "$tr" &
  sleep 30
done < "$1"
wait
