#!/bin/bash
# ALL OF HER NEW MOVES BAKED, four at a time (about ten minutes).   tools/mage_moves_bake.sh <scratch dir>
cd "$(dirname "$0")/.."; D=$1; G="mage mage-bare mage-crook mage-ebb mage-icicle mage-resonance mage-rod mage-walkingstick"
npx esbuild tools/mage_moves_bake.ts --bundle --platform=node --format=esm --outfile="$D/bake.mjs" --log-level=error --external:playwright
for g in $G; do for s in 0 1 2 3 4 5 6 7; do echo "$g $s"; done; done | xargs -P 4 -L 1 sh -c 'node "$0/bake.mjs" paint $1 $2 "$0"' "$D" || exit 1
node "$D/bake.mjs" clean - "$D" || exit 1
for g in $G; do echo $g; done | xargs -P 3 -I{} node "$D/bake.mjs" join {} "$D"
