#!/bin/bash
# THE CLERIC BAKED, all of her: tools/heroes6_cleric_bake.sh <scratch dir> [weapon ...]      (four at once; JOBS=n for another number)
set -e
D=$1; shift; W=("$@"); [ ${#W[@]} = 0 ] && W=(plain steeple bell reliquary)
J=${JOBS:-4}
[ -n "$JOIN_ONLY" ] || for w in "${W[@]}"; do for s in 0 1 2 3 4 5 6 7; do echo "$w $s"; done; done | xargs -P "$J" -L1 sh -c 'node --import tsx tools/heroes6_cleric_bake.ts paint $0 $1 '"$D"
printf '%s\n' "${W[@]}" | xargs -P "$J" -I{} node --import tsx tools/heroes6_cleric_bake.ts join {} "$D"
if python3 -c "import zopfli" 2>/dev/null; then python3 tools/heroes6_cleric_squeeze.py godot/assets/heroes/cleric_anew*.png; else echo "(no zopfli: the files stay as they are)"; fi
