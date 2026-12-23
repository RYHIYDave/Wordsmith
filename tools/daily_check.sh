#!/bin/bash
# THE DAILY FLOOR'S CHECKS (godot/scripts/daily/check_daily.gd):  tools/daily_check.sh <out dir> [chain|proof]
# (MORE: flags for every one of its starts, e.g. MORE="--demonhero=1 --tinkturrets=1")
# chain: a day through several runs of the app, truly closed and opened between them; off; the clock at 20 and 60 pictures a second.
# proof: the same day dealt in two apps with two different saves (a new one, no hero bought, 20 pictures a second; one with everything,
#        every paid hero counted as bought, 60 a second, mouse in place of touch): each floor's list equal, letter for letter.
OUT=$(realpath -m "$1"); mkdir -p "$OUT"; ROOT=$(cd "$(dirname "$0")/.." && pwd); WHAT=${2:-chain}
at() { echo $((20810*86400+7*3600+($1-1)*86400+${2:-3600})); }
one() { # <home> <log> <now> <fps> <only> <flags>
  XDG_DATA_HOME=$1 timeout 280 godot --headless --path "$ROOT/godot" --fixed-fps $4 -- --only=$5 --run=1 --splash=0 --phone=1266x585 --now=$3 --shots="$OUT" "${@:6}" $MORE > "$OUT/$2.txt" 2>&1; }
save() { # <home> <everything?>
  local U="$1/godot/app_userdata/Wordsmith"; mkdir -p "$U"
  python3 - "$ROOT" "$U" "$2" <<'P'
import json, sys
root, u, every = sys.argv[1:4]
d = json.load(open(f'{root}/docs/audit/2026-12-23/one-life/old_saves/normal.json')); r = d['run']
r.update(oneLife=True, caved=True)
if every == '1':
    w = json.load(open(f'{root}/godot/assets/loot/trials.json'))['trials']['mage']['20']['words']
    r.update(level=40, cleared=20, way=20, words=w, gold=99999, chainedBeaten=[2, 3, 4, 5], chainedTold=True, talents=[], points=9, meld='open', dust=500)
    d['meta']['lexicon'] = {k: 9 for k in w}; d['meta']['known'] = {k: {'found': True} for k in w}; d['meta']['taught'] = True
json.dump(d, open(f'{u}/wordsmith_save.json', 'w'))
P
}
if [ "$WHAT" = proof ]; then
  for D in ${DAYS:-2 34 3 17 20 11}; do
    (A=$(mktemp -d); B=$(mktemp -d); save "$B" 1
    one "$A" "deal_new_$D" $(at $D) 20 dailydeal --daily=1 --touch=1 --tag=new_$D &
    one "$B" "deal_all_$D" $(at $D 80000) 60 dailydeal --daily=1 --tag=all_$D --asapp=iOS --swipehold=1 & wait
    grep -h "^DAILYDEAL" "$OUT/deal_new_$D.txt"  | head -1
    cmp "$OUT/deal_new_$D.txt.list" "$OUT/deal_all_$D.txt.list" && echo "PROOF day $D: the two lists EQUAL, $(wc -l < "$OUT/deal_new_$D.txt.list") lines, $(md5sum < "$OUT/deal_new_$D.txt.list" | cut -c1-8)" || echo "PROOF day $D: NOT EQUAL")
  done; exit
fi
H=$(mktemp -d); save "$H" 0
( one "$H" step1 $(at 1) 30 daily --daily=1 --touch=1 --step=1
  one "$H" step2 $(at 1 7200) 30 daily --daily=1 --touch=1 --step=2
  H4=$(mktemp -d); cp -r "$H/." "$H4"
  one "$H4" step4 $(at 2 3660) 30 daily --daily=1 --touch=1 --step=4 &
  one "$H" step3 $(at 2 1800) 30 daily --daily=1 --touch=1 --step=3; wait ) &
( H5=$(mktemp -d); save "$H5" 0; one "$H5" step5 $(at 5) 30 daily --daily=1 --touch=1 --step=5
  HO=$(mktemp -d); save "$HO" 0; one "$HO" stepoff $(at 5) 30 daily --daily=0 --step=off
  one "$(mktemp -d)" clock20 $(at 2) 20 daily --daily=1 --step=clock; one "$(mktemp -d)" clock60 $(at 2) 60 daily --daily=1 --step=clock ) &
wait
grep -hE "^DAILY |SCRIPT ERROR" "$OUT"/step*.txt "$OUT"/clock*.txt
