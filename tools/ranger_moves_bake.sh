#!/bin/bash
# THE RANGER'S NEW MOVES, BAKED WHOLE (tools/ranger_moves_bake.ts): his own bow and his six unique ones.   tools/ranger_moves_bake.sh <scratch dir> [group ...]
set -e
d=$1; shift; mkdir -p "$d"
g=("$@"); [ ${#g[@]} = 0 ] && g=(ranger_moves ranger_moves-fledgling ranger_moves-longshot ranger_moves-poachers ranger_moves-rainwalker ranger_moves-runnersbow ranger_moves-threefold)
for n in "${g[@]}"; do for s in 0,1 2,3 4,5 6,7; do echo "$n $s"; done; done | xargs -P 4 -L 1 sh -c 'node --import tsx tools/ranger_moves_bake.ts paint "$0" "$1" "'"$d"'" > /dev/null'
printf '%s\n' "${g[@]}" | xargs -P 3 -I{} node --import tsx tools/ranger_moves_bake.ts join {} "$d"
printf '%s\n' "${g[@]}" | xargs -P 4 -I{} node --import tsx tools/ranger_moves_bake.ts expect {} "$d" > /dev/null
# (the same pictures packed tighter: python's zopfli, where it is there)
python3 tools/ranger_moves_squeeze.py "${g[@]}"
