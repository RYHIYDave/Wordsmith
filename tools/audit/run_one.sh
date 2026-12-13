#!/bin/bash
# AUDIT ONLY. One autopilot run with the frame recorder: run_one.sh <name> <cls> <fps> [args...]; env WS_* passed through.
# Its log: $OUT/<name>/log.txt ; its pictures and tables in $OUT/<name>/.
OUT=${OUT:-/tmp/claude-0/s/746018829316/scratchpad/runs}
name=$1; cls=$2; fps=$3; shift 3
d=$OUT/$name; mkdir -p $d/xdg
cd "$(dirname "$0")/../../godot"
start=$(date +%s)
XDG_DATA_HOME=$d/xdg timeout ${WS_TIMEOUT:-14400} xvfb-run -a godot --path . --rendering-driver opengl3 --fixed-fps $fps -- \
  --cls=$cls --shots=$d --phone=${PHONE:-1266x585} "$@" > $d/log.txt 2>&1
echo "EXIT $? after $(( $(date +%s) - start )) s" >> $d/log.txt
