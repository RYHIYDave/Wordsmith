#!/bin/bash
# The Gladiator's pictures for the game, all of them.   tools/heroes6_gladiator_bake.sh [scratch dir]
set -e
T=${1:-${TMPDIR:-/tmp}/gladbake}; mkdir -p "$T"
for s in 0,1 2,3 4,5 6,7; do npx tsx tools/heroes6_gladiator_bake.ts paint $s "$T" & done; wait
npx tsx tools/heroes6_gladiator_bake.ts join "$T"
