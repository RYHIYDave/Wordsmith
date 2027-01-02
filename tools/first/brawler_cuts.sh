#!/bin/sh
# ALL THE BRAWLER'S CUT-OUTS AND HIS PAGE, made again.  sh tools/first/brawler_cuts.sh <folder of today's pictures (npx tsx tools/brawler_anew_pics.ts <folder> new stand:0:frontL stand:0:back run:12:frontL)>
O=docs/audit/2026-12-26/heroes-first/brawler
c() { npx tsx tools/first/brawler_cut.ts $O/cut "$@"; }
c stand_front_left:stand:0.75:frontL stand_front_right:stand:0.75:front stand_toward:stand:0.75:toward stand_away:stand:0.75:away &
c stand_behind:stand:0.75:back stand_behind_left:stand:0.75:rearL stand_left:stand:0.75:sideL stand_right:stand:0.75:sideR &
c run_front_left:run:0.54:frontL run_behind:run:0.54:back run_front_right:run:0.54:front run_left:run:0.54:sideL &
c town_front_left:town:1.5:frontL town_behind:town:1.5:back town_toward:town:1.5:toward &
wait
python3 -W ignore tools/first/brawler_page.py "$1" $O
