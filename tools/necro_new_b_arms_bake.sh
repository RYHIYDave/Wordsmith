#!/bin/bash
# The three scythes the new Necromancer finds, baked for the game (tools/necro_new_b_arms_bake.ts; the wheel on each: tools/necro_new_b_bake.ts), four at a time: tools/necro_new_b_arms_bake.sh <work dir> [arm ...]
# (After any bake of her own sheets: these are laid over those.)
W=$1; shift; mkdir -p "$W"; ARMS=${*:-field bone grave}; cd "$(dirname "$0")/.."
for a in $ARMS; do rm -f "$W/$a"-*.json.gz; for i in 0 1 2 3 4 5 6 7; do echo "$a $i"; done; done | xargs -P "${JOBS:-4}" -L1 bash -c 'node --import tsx tools/necro_new_b_arms_bake.ts paint $0 $1 '"$W" | grep -E "CUT|rror" | head -20
for a in $ARMS; do node --import tsx tools/necro_new_b_arms_bake.ts join "$a" "$W" || exit 1; done
tools/necro_new_b_bake.sh "$W" $(for a in $ARMS; do echo "wheel-$a"; done)
