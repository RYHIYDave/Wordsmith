#!/bin/sh
# THE SHEET OF THE UNIQUE WEAPONS IN THE HEROES' HANDS: each beside its own picture in the bag, standing and in the furthest picture of one blow, three times enlarged.
#   sh tools/first/skins_sheet.sh <out.png>
set -e
T=$(mktemp -d); L="npx tsx tools/first/skins_look.ts"
A=patience,emptycloak,slowknife,ninesheaths,shears; S=singlechamber,onthebeat,fistful,carousel,bankshot; C=reckoning,cometchain,manyheads,forcedmarch
$L hero=assassin arms=$A shots=stand:0:toward crop=-42,-66,42,32 out=$T/a0.png & $L hero=assassin arms=$A shots=tap3:3:frontL crop=-112,-82,58,32 out=$T/a1.png &
$L hero=spellslinger arms=$S shots=stand:0:frontL crop=-64,-90,56,32 out=$T/s0.png & wait
$L hero=spellslinger arms=$S shots=tap3:8:front crop=-60,-90,84,32 out=$T/s1.png & $L hero=cleric arms=$C shots=stand:0:front crop=-60,-84,56,32 out=$T/c0.png & $L hero=cleric arms=$C shots=tap1:11:front crop=-98,-84,122,32 out=$T/c1.png & wait
python3 -I tools/first/skins_sheet.py "$T" "$1" "$PWD"
