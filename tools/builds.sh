#!/bin/bash
# FOUR BUILDS OF EACH HERO, FOUGHT (godot/scripts/check_builds_fight.gd): tools/builds.sh <out dir> [builds.json]   CLS="warrior mage" BUILDS="0 1 2 3" LEVELS="10 20 50" SEED=1 SECS=40 JOBS=4 VS=one,crowd,boss MORE=
# A game for each build at each level, no screen; one that has come to its end is not run again. Then tools/builds_sum.py <out dir>.
OUT=$(realpath -m "$1"); mkdir -p "$OUT"; ROOT=$(cd "$(dirname "$0")/.." && pwd); export OUT ROOT FILE=$(realpath "${2:-$ROOT/docs/audit/2027-01-02/builds/builds.json}") SEED=${SEED:-1} SECS=${SECS:-40} VS=${VS:-one,crowd,boss} MORE
one() { local L=$OUT/$1_$2_$3_$SEED.txt X; grep -q "^BUILDS DONE" "$L" 2>/dev/null && return; X=$(mktemp -d)
  WS_LAYING=${LAYING:-} XDG_DATA_HOME=$X timeout ${MOST:-900} godot --headless --path "$ROOT/godot" --fixed-fps 30 -- --only=builds --heroesfirst=1 --herowords=1 --cls=$1 --build=$2 --levels=$3 --vs=$VS --secs=$SECS --seed=$SEED --builds="$FILE" --shots="$OUT" --phone=1266x585 --touch=1 $MORE > "$L" 2>&1; rm -rf "$X"; }
export -f one
for l in ${LEVELS:-10 20 50}; do for c in ${CLS:-warrior brawler ranger tinkerer mage demon cannoneer gladiator assassin spellslinger necromancer cleric}; do for b in ${BUILDS:-0 1 2 3}; do echo "$c $b $l"; done; done; done | xargs -P ${JOBS:-4} -L1 bash -c 'one $0 $1 $2'
grep -hE "^BUILD [{]" "$OUT"/*.txt | wc -l
