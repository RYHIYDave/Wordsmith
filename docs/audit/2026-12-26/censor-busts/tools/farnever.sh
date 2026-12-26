#!/bin/bash
S=${S:-/tmp/censor}; N=$1
(T=900 $S/dead.sh ${N}f "ranger mage" far 2) & sleep 1
(T=900 $S/dead.sh ${N}v_a "warrior mage" never 2) & sleep 1
(T=900 $S/dead.sh ${N}v_b "brawler warlock" never 2) & sleep 1
(T=900 $S/dead.sh ${N}v_c "ranger tinkerer" never 2) &
wait
echo "== far"; python3 $S/sum.py "$S/dead/${N}f.log"; python3 $S/table.py "$S/dead/${N}f.log" | tail -14; python3 $S/gaps.py "$S/dead/${N}f.log"
echo "== never"; python3 $S/sum.py "$S/dead/${N}v_[abc].log"; python3 $S/table.py "$S/dead/${N}v_[abc].log" | tail -14
grep -h "SCRIPT ERROR\|RKSTUCK" $S/dead/${N}*.log | sort | uniq -c | head
echo FNDONE
