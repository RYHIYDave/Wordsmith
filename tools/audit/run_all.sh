#!/bin/bash
# AUDIT ONLY: every class through floors 1-10 (a hero as he starts, --trial=1, the layings by tools/audit/lays.py) and 11-20 (the
# level select's hero for floor 11), and endless 1-10 for two classes; four at a time. OUT=<dir> tools/audit/run_all.sh
cd "$(dirname "$0")/../.."
L=godot/assets/newfloor/layouts.json
i=0
for c in warrior ranger tinkerer mage_fire warlock brawler; do
  echo "A_$c $c WS_AUTORUN_FROM=1 WS_AUTORUN_TO=10 WS_AUDIT_LAYS=$(python3 tools/audit/lays.py $L $i) --trial=1"
  echo "B_$c $c WS_AUTORUN_FROM=11 WS_AUTORUN_TO=20 WS_AUDIT_LAYS= --trial=11"
  i=$((i+1))
done > /tmp/audit_jobs.txt
echo "E_warrior warrior WS_AUTORUN_ENDLESS=10 WS_AUDIT_LAYS= WS_X=1 --trial=20" >> /tmp/audit_jobs.txt
echo "E_mage_fire mage_fire WS_AUTORUN_ENDLESS=10 WS_AUDIT_LAYS= WS_X=1 --trial=20" >> /tmp/audit_jobs.txt
cat /tmp/audit_jobs.txt | xargs -P ${PAR:-4} -L 1 bash -c 'env "$2" "$3" "$4" WS_TIMEOUT=14400 tools/audit/run_one.sh "$0" "$1" 30 --only=audit "$5"'
