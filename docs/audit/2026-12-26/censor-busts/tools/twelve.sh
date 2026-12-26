#!/bin/bash
# twelve.sh <tag> [more args]  : twelve middling hands (six classes, two fights each), four at a time
S=${S:-/tmp/censor}; N=$1; shift
(T=900 $S/dead.sh ${N}_a "warrior mage" middling 2 "$@") & sleep 1
(T=900 $S/dead.sh ${N}_b "brawler warlock" middling 2 "$@") & sleep 1
(T=900 $S/dead.sh ${N}_c "ranger tinkerer" middling 2 "$@") &
wait; python3 $S/sum.py "$S/dead/${N}_[abc].log"; grep -h "RKGREAT\|RKIDLE\|RKSTUCK\|SCRIPT ERROR" $S/dead/${N}_[abc].log | cut -c1-200
