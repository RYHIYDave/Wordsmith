#!/bin/bash
# THE BRAWLER ANEW: his two sheets (tools/brawler_anew_pics.ts, laid out by tools/warrior_anew_sheet.py): <scratch dir> <out dir>
set -e
D="$1"; O="$2"; T="npx tsx tools/brawler_anew_pics.ts"
G="stand:0:front stand:0:toward stand:0:frontL stand:0:sideL stand:0:backL stand:0:away stand:0:back stand:0:side"
$T "$D/sides" today $G; $T "$D/sides" new $G
$T "$D/moves" new run:3:side run:8:toward hook:9:toward hook:14:toward hook:20:toward roundkick:10:side roundkick:16:side hurt:4:toward dodge:18:side fall:95:toward
python3 tools/warrior_anew_sheet.py sides "$D/sides" "$O/brawler_anew.png"
python3 tools/warrior_anew_sheet.py moves "$D/moves" "$O/brawler_moves.png"
