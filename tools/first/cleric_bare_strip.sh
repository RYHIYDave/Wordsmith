#!/bin/bash
# For the checker (docs/art/ATTACK_STANDARD.md 6): every picture of her three blows in the card's view, bare, twice as large; and a bare film of them from four sides at the game's size.
set -e
cd "$(dirname "$0")/../.."; O=docs/art/attacks/cleric_first
for n in 1 2 3; do BARE=1 W=250 H=190 DX=110 DY=50 npx tsx tools/first/cleric_blowlook.ts $O/tap$n/strip_bare.png 2 tap$n:side:0-5 tap$n:side:6-11 tap$n:side:12-17 tap$n:side:18-22 & done; wait
