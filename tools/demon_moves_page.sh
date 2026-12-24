#!/bin/bash
# HIS PAGE for the owner.   tools/demon_moves_page.sh <scratch dir, see demon_moves_page.py>
cd "$(dirname "$0")/.."
P="npx tsx tools/demon_moves_pics.ts $1/p"
$P t1=tap1:15:side::L,12,13,0.85 t2=tap2:15.4:side::R,12,13,0.85 t3=tap3:15:side::LR,12.3,13,0.85 h1=hold:8:front h2=hold:22:front &
$P h3=hold:25:front r0=roll:0:side r1=roll:2.5:side r2=roll:3:side r3=roll:5:side r4=roll:7.5:side r5=roll:11:side &
$P b1=big_in:23:front b2=big_1:23:front b3=big_3:0:front g1=big_go:15:front:hot & 
$P f1=fall:8:front f2=fall:13:front f3=fall:24:front f4=fall:42:front &
wait
python3 tools/demon_moves_page.py "$1"
