#!/bin/bash
# The Gladiator's pose sheets: every list from two sides, its keys and what lies between.   tools/heroes6_gladiator_sheets.sh <scratch> <out dir>
L="npx tsx tools/heroes6_gladiator_look.ts"; T=$1/sheets; mkdir -p "$T"
one() { $L "$T/$1.png" "$2" "$3" "$4" 3 > /dev/null; }
A="front,back"
(one 01_tap1 tap1 0,2,4,5,6,8,11,15 $A; one 02_tap2 tap2 0,2,4,5,6,7,11,16 $A; one 03_tap3 tap3 0,3,6,7,8,9,10,12,15,22 $A; one 04_hold hold 0,3,5,7,9,12,15,16,17,18 $A) &
(one 05_hold2 hold 19,20,21,22,23,24,25,26,27,28 $A; one 06_roll roll 0,1,2,3,4,5,7,9,10,12 $A; one 07_big_in big_in 0,2,4,6,8 $A; one 08_big_1 big_1 0,2,4,6,8,10,12,14 front) &
(one 09_big_2 big_2 0,2,4,6,8,10,12,14 front; one 10_big_3 big_3 0-7 front; one 11_big_go big_go 0,2,4,5,6,7,8,10,13,20 $A; one 12_big_end big_end 0,2,3,4,5,6,7,8,10,14 $A) &
(one 21_stand stand 0,15,30,45 $A; one 22_cheer cheer 0,8,15,18,26,38,46 $A; one 23_beat beat 0,7,9,12,14,16,23,30 $A; one 24_run run 0-15/2 $A) &
wait
(one 25_run_bare run_bare 0-15/2 $A; one 26_town_stand town_stand 0,15,30,45 $A; one 27_town_wave town_wave 0,5,9,15,21,27,35 $A; one 28_town_walk town_walk 0-19/2 $A) &
(one 29_struck_f struck_f 0,1,2,3,4,6,9 $A; one 30_struck_b struck_b 0,1,2,3,4,6,9 $A; one 31_fall fall 0,4,8,11,15,18,21,23,26,29 $A; one 32_fall2 fall 32,35,40,46,49,52,55,58,62,72 $A) &
wait
python3 - "$T" "$2" <<'P'
import sys,glob
from PIL import Image,ImageDraw,ImageFont
t,o=sys.argv[1:3];f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',22)
for n,lo,hi in (('poses_fight.png',0,20),('poses_rest.png',20,40)):
    P=[(p.split('/')[-1][3:-4],Image.open(p).convert('RGB')) for p in sorted(glob.glob(t+'/*.png')) if lo<=int(p.split('/')[-1][:2])<hi]
    W=max(i.width for _,i in P);r=Image.new('RGB',(W,sum(i.height+30 for _,i in P)),(28,24,44));d=ImageDraw.Draw(r);y=0
    for k,i in P: d.text((6,y+2),k,font=f,fill=(240,232,214));r.paste(i,(0,y+30));y+=i.height+30
    r.save(f'{o}/{n}',optimize=True);print(n,r.size)
P
