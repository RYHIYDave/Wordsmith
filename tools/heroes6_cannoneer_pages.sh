#!/bin/bash
# THE CANNONEER'S TWO PAGES for the owner, his line-up and his outline.   tools/heroes6_cannoneer_pages.sh <scratch dir with floors/, heroes/>
set -e
cd "$(dirname "$0")/.."
npx tsx tools/heroes6_cannoneer_pics.ts "$1/p" front=stand:front:0 behind=stand:away:0 \
  k3=stand:away:0:3 k2=stand:away:0:2 k1=stand:away:0:1 k0=stand:away:0:0 f3=stand:front:0:3 f2=stand:front:0:2 f1=stand:front:0:1 f0=stand:front:0:0 \
  t1=tap1:side:5 t1k=tap1:side:7 t2w=tap2:side:4 t2=tap2:side:7 t2k=tap2:side:10 t3=tap3:side:6 t3k=tap3:side:9 t3w=tap3:side:4 ph=tap1:side:6 \
  h1=hold:front:7:3 h2=hold:front:10:3 h3=stand:frontL:0:2 h4=struck_f:side:3:2 r1=roll:side:1 r2=roll:side:3 r3=roll:side:5 r4=roll:side:7 r5=roll:side:10 \
  b1=big_in:side:6 b2=big_in:side:17.5 b3=big_1:side:17 b4=big_2:side:14 b5=big_2:side:17 b6=big_3:side:0 g1=big_go:side:4 g2=big_go:side:6 g3=big_go:side:9 g4=big_go:side:14 \
  town=town_stand:front:0 sit=fall:front:35 keg=keg:- keglit=keg:0.2 keglit2=keg:0.7
python3 tools/heroes6_cannoneer_pages.py "$1"
