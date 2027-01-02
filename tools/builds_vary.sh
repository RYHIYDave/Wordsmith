#!/bin/bash
# WHAT ONE TALENT, WORD OR UNIQUE IS WORTH (godot/scripts/check_builds_vary.gd): tools/builds_vary.sh <out dir> <what> <hero:build[,build]:slices> ...   SECS=15 JOBS=4 LEVEL=50
OUT=$(realpath -m "$1"); WHAT=$2; shift 2; mkdir -p "$OUT"; ROOT=$(cd "$(dirname "$0")/.." && pwd); export OUT ROOT WHAT FILE=$ROOT/docs/audit/2027-01-02/builds/builds.json SECS=${SECS:-15} LEVEL=${LEVEL:-50} SEED=${SEED:-1}
one() { local L=$OUT/${WHAT}_$1_$2_$3_$SEED.txt X; grep -q "^BUILDS DONE" "$L" 2>/dev/null && return; X=$(mktemp -d)
  XDG_DATA_HOME=$X timeout ${MOST:-1800} godot --headless --path "$ROOT/godot" --fixed-fps 30 -- --only=builds --part=vary --vary=$WHAT --heroesfirst=1 --herowords=1 --cls=$1 --build=$2 --slice=$3/$4 --levels=$LEVEL --secs=$SECS --seed=$SEED --builds="$FILE" --shots="$OUT" --phone=1266x585 --touch=1 > "$L" 2>&1; rm -rf "$X"; }
export -f one
for a in "$@"; do IFS=: read -r c b n <<< "$a"; for i in $(seq 0 $((${n:-1}-1))); do echo "$c $b $i ${n:-1}"; done; done | xargs -P ${JOBS:-4} -L1 bash -c 'one $0 $1 $2 $3'
