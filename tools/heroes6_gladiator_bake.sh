#!/bin/bash
# The Gladiator's pictures for the game, both his ways.   tools/heroes6_gladiator_bake.sh [scratch dir] [shield|two: only that way]
set -e
T=${1:-${TMPDIR:-/tmp}/gladbake}
for w in ${2:-shield two}; do
  mkdir -p "$T/$w"
  for s in 0,1 2,3 4,5 6,7; do WAY=$w npx tsx tools/heroes6_gladiator_bake.ts paint $s "$T/$w" & done; wait
  WAY=$w npx tsx tools/heroes6_gladiator_bake.ts join "$T/$w"
done
