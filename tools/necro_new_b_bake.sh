#!/bin/bash
# The new Necromancer and her dead baked for the game (tools/necro_new_b_bake.ts), four at a time: tools/necro_new_b_bake.sh <work dir> [set ...]     (queen wheel blade claws spear guard giant)
W=$1; shift; mkdir -p "$W"; SETS=${*:-queen wheel blade claws spear guard giant}; cd "$(dirname "$0")/.."
for s in $SETS; do rm -f "$W/$s"-*.json.gz; for i in 0 1 2 3 4 5 6 7; do [[ "$s" = wheel* ]] && [ $i != 0 ] || echo "$s $i"; done; done | xargs -P "${JOBS:-4}" -L1 bash -c 'node --import tsx tools/necro_new_b_bake.ts paint $0 $1 '"$W" | grep -E "CUT|rror" | head -20
for s in $SETS; do node --import tsx tools/necro_new_b_bake.ts join "$s" "$W" || exit 1; done
