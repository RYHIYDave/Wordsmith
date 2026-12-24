#!/bin/bash
# the force cards of all his new blows, told short: what FAILS, the last line, and the three sizes beside today's.   tools/brawler_moves_force.sh
cd "$(dirname "$0")/.."; D=docs/audit/2026-12-24/heroes6/brawler/force
npx tsx tools/brawler_moves_force.ts || exit 1
node tools/force_card.mjs --body $(ls $D/*.json | grep -v today) > $D/cards.txt; grep -E "FAIL|FORCE CARD, THE BODY" $D/cards.txt | cut -c1-190
for f in $(ls $D/*.json); do echo "$(basename $f .json) $(node tools/force_card.mjs --numbers $f | tr -d '\n' | python3 -c "
import sys,json; t=sys.stdin.read(); d=json.loads(t[t.index('{'):t.rindex('}')+1]); print(*[f'{k} {d[k]:.2f}' for k in ('windupPath','strikePath','strikePeak','bodyRange')])")"; done
