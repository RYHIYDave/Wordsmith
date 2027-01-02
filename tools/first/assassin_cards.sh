#!/bin/bash
# THE ASSASSIN'S FORCE CARDS, today's blows beside them: bash tools/first/assassin_cards.sh -> docs/audit/2027-01-01/assassin/force/
cd "$(dirname "$0")/../.." || exit 1
D=docs/audit/2027-01-01/assassin/force; had=$(ls -d docs/audit/2026-12-24/heroes6 2>/dev/null)
npx tsx tools/heroes6_assassin_force.ts >/dev/null && npx tsx tools/first/assassin_force.ts docs/audit/2026-12-24/heroes6/assassin/force
[ -z "$had" ] && rm -rf docs/audit/2026-12-24/heroes6
for m in tap1 tap2 tap3 tap4 hold_end; do node tools/force_card.mjs --body $D/$m.json; done > $D/CARD_BODY.txt
grep "^FORCE CARD,\|FAIL" $D/CARD_BODY.txt
