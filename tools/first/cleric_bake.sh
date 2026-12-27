#!/bin/bash
# THE CLERIC DRAWN LARGE, BAKED: tools/first/cleric_bake.sh [scratch dir]     (four sides at once)
set -e
D=${1:-$(mktemp -d)}
seq 0 7 | xargs -P "${JOBS:-4}" -I{} node --import tsx tools/first/cleric_bake.ts paint {} "$D"
node --import tsx tools/first/cleric_bake.ts join "$D"
