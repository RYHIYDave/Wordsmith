#!/bin/bash
S=/tmp/claude-0/s/148274827120/scratchpad
one(){ :; }
{ for c in warrior brawler mage ranger warlock tinkerer; do echo "F|$c|19|1"; echo "F|$c|19|2"; done
  for b in unfinished queen scraper chained princess; do for c in "warrior brawler" "mage ranger" "warlock tinkerer"; do echo "B|$b|$c|good"; echo "B|$b|$c|careless"; done; done
  for g in 6 13 7 16 3; do for c in warrior brawler mage ranger warlock tinkerer; do echo "F|$c|$g|1"; done; done
  for g in 1 2 4 5 8 9 10 11 12 14 15 17 18 20; do for c in warrior brawler mage ranger warlock tinkerer; do echo "F|$c|$g|1"; done; done
  for b in headsman stag crier ratking censor warden amalgam fleshmancer cantor warchief mistwolf eye physician prince gqueen gking moth; do for c in "warrior brawler" "mage ranger" "warlock tinkerer"; do echo "B|$b|$c|good"; echo "B|$b|$c|careless"; done; done; } | xargs -P 4 -d '\n' -I{} $S/one3.sh "{}"
echo OK > $S/rawfair/ALL
