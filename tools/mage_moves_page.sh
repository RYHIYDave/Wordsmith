#!/bin/bash
# HER PAGE: her pictures, then the page.   tools/mage_moves_page.sh <scratch, as tools/mage_moves_page.py says> <out dir>
cd "$(dirname "$0")/.."; T="npx tsx tools/mage_moves_actors.ts $1/act"; mkdir -p "$1/act" "$2"
$T w1=wave1:5:side w2=wave2:5:side w3=wave3:5:front o1=orb:3:front o2=orb:7:side o3=orb:8:side &
$T r1=roll:1:front r2=roll:3:front r3=roll:4.5:front r4=roll:6:front r5=roll:8:front r6=roll:10.5:front h1=struck_f:3:front h2=struck_b:3:side &
$T b1=big_in:5:side b2=big_on:4.5:side b3=big_on:43:side big=big_on:7.5:side walk=big_walk:4:side f1=fall:13.5:front f2=fall:30:front &
wait; python3 tools/mage_moves_page.py "$1" "$2"
