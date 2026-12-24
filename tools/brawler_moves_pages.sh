#!/bin/bash
# THE BRAWLER'S TWO PAGES for the owner, his line-up and his outline.   tools/brawler_moves_pages.sh <scratch dir with fl/sq.png (a floor), fl/row.png and ol.png (the other heroes' line-up)>
set -e
cd "$(dirname "$0")/.."; P=$1/p; mkdir -p "$P"
npx esbuild tools/brawler_moves_pics.ts --bundle --platform=node --format=esm --outfile="$P/pics.mjs" --log-level=error
npx tsx tools/brawler_anew_pics.ts "$P/today" today stand:0:front stand:0:back jab:12:front &
j() { mkdir -p "$P/$1"; node "$P/pics.mjs" "$P/$1" "${@:2}"; }
j a front=stand:front:0 behind=stand:back:0 sidev=stand:toward:0 ph=cross:side:15:handR:elbowR:2 armf=cross:front:15 \
  t1=jab:side:12:handL:elbowL:1 t2=cross:side:14:handR:elbowR:2 t3=hook:side:15:handL:shoulderL:1.6 t4=uppercut:side:17:handR:shoulderR:3.4 run=run:side:3 &
j b k1=roundkick:side:17:toeL:kneeL:2.2 k2=push:side:17:toeR:kneeR:1.8 k3=spinkick:side:15:toeR:kneeR:1.2 k4=spinkick:side:16:toeR:kneeR:1.4 r1=roll:side:1 r2=roll:side:2 r3=roll:side:4 r4=roll:side:5 r5=roll:side:7 r6=roll:side:10 r7=stand:side:3 &
j c b1=big_in:side:11 b2=big_on:side:1 b3=big_walk:side:4 b4=big_end:side:8 g=big_end:side:13:handR:shoulderR:3.6 q=kicks_on:side:13 s1=struck_f:side:4 s2=struck_b:side:4 \
  f1=fall:front:3 f2=fall:front:14 f3=fall:front:38 f4=fall:front:58 f5=fall:front:74 f6=fall:front:89 &
wait
python3 tools/brawler_moves_pages.py "$1" $2
