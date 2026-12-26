#!/bin/bash
S=${S:-/tmp/censor}
for b in "1 2 3 4" "5 6 7 8" "9 10 11 12"; do
  $S/seeds.sh sd_c 0 warrior $b >> $S/sd_c.txt 2>&1
  $S/seeds.sh sd_f 1 ranger $b >> $S/sd_f.txt 2>&1
done
echo ALLDONE >> $S/sd_f.txt
