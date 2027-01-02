#!/bin/bash
# THE SHEET OF SKINS TWO: every unique weapon of the Gladiator, the Cannoneer, the Necromancer and the Demon alone, in the hand as he stands, and in the furthest picture of one blow.
#   bash tools/first/skins_two_sheet.sh <working folder> <out folder> [gladiator|cannoneer|necromancer|demon ...]      (a sheet a hero, and one of all)
set -e; W=$1; O=$2; shift 2; mkdir -p "$W" "$O"; cd "$(dirname "$0")/../.."
H="${*:-gladiator cannoneer necromancer demon}"
cells() { for k in $(case $1 in gladiator) echo oldfavourite heavyhaul tothedeath uproar;; cannoneer) echo bearhug leakykeg bigmouth swivelgun ghostship ninepins;; necromancer) echo rookery blackflock oldguard onebyone bonegrown carrioncall;; demon) echo debtcollectors longburn unsignedpair;; esac); do
  case $1 in
    gladiator) echo "$k-a=gladiator:$k:alone:0:x $k-b=gladiator:$k:stand:0:frontL $k-c=two:$k:stand:0:toward $k-d=gladiator:$k:tap1:8:side";;
    cannoneer) echo "$k-a=cannoneer:$k:alone:0:x $k-b=cannoneer:$k:stand:0:side $k-c=cannoneer:$k:stand:0:toward $k-d=cannoneer:$k:tap1:4:toward";;
    necromancer) echo "$k-a=necromancer:$k:alone:0:x $k-b=necromancer:$k:stand:0:frontL $k-c=necromancer:$k:stand:0:front $k-d=necromancer:$k:tap1:10:sideL";;
    demon) echo "$k-b=demon:$k:stand:0:toward $k-c=demon:$k:stand:0:frontL $k-d=demon:$k:tap1:14:toward";;
  esac; done; }
for h in $H; do cells $h; done | xargs -P "$(nproc)" -d '\n' -I{} sh -c 'npx tsx tools/first/skins_two_dump.ts '"$W"' {}'
python3 tools/first/skins_two_sheet.py "$W" "$O" $H
