#!/bin/bash
# ALL OF THE BRAWLER ANEW: his pictures, side by side a job, four at once; then the sheets. A side painted is kept (.bake/brawler_anew): stopped, it goes on.
#   tools/brawler_anew_bake.sh [group,group,...]        then: godot --headless --path godot --import
cd "$(dirname "$0")/.."
G=${1:-cards,brawler,brawler-brassknuckles,brawler-butcherswraps,brawler-fourthglobe,brawler-lastround,brawler-tapedknuckles,brawler-winningstreak}
for v in 0 1 2 3 4 5 6 7; do echo "$v $G${PACKS:+ $PACKS}"; done | xargs -P ${JOBS:-4} -L1 node --max-old-space-size=6000 --import tsx tools/brawler_anew_bake.ts paint || exit 1
node --import tsx tools/brawler_anew_bake.ts lay "$G"
