#!/bin/bash
# Audit (art-heroes): run Godot checks by name, N at a time, each with its own save folder and shots folder.
# tools/audit/run_checks.sh <out dir> <parallel> <only[:extra args]>...
OUT=$1; P=$2; shift 2
cd "$(dirname "$0")/../../godot"
run() {
  local spec=$1; local only=${spec%%:*}; local extra=""; [ "$spec" != "$only" ] && extra=${spec#*:}
  local tag=$(echo "$spec" | tr ':= ,/' '_____')
  mkdir -p "$OUT/$tag"
  XDG_DATA_HOME="$OUT/$tag/xdg" timeout ${TMO:-900} xvfb-run -a godot --path . --rendering-driver opengl3 --fixed-fps 30 -- \
    --only=$only $extra --shots="$OUT/$tag" --phone=1266x585 --touch=1 > "$OUT/$tag/run.log" 2>&1
  echo "DONE $spec exit $? shots $(ls "$OUT/$tag" | grep -c png)"
}
for s in "$@"; do
  while [ "$(jobs -r | wc -l)" -ge "$P" ]; do sleep 2; done
  run "$s" &
done
wait
