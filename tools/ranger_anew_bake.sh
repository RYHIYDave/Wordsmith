#!/bin/bash
# THE RANGER PAINTED ANEW, baked whole: his own group and one for each unique bow (tools/ranger_anew_bake.ts), four shares at once.
#   tools/ranger_anew_bake.sh <scratch dir> [group ...]
set -e
d=$1; shift
g=("$@"); [ ${#g[@]} = 0 ] && g=(ranger_anew ranger_anew-card ranger_anew-fledgling ranger_anew-longshot ranger_anew-poachers ranger_anew-rainwalker ranger_anew-runnersbow ranger_anew-threefold)
for n in "${g[@]}"; do
  p=()
  for s in 0,1 2,3 4,5 6,7; do node --import tsx tools/ranger_anew_bake.ts part "$n" $s "$d" & p+=($!); done
  for q in "${p[@]}"; do wait "$q"; done
  node --import tsx tools/ranger_anew_bake.ts lay "$n" "$d"
  rm -f "$d/$n".*.raw "$d/$n".*.json
done
