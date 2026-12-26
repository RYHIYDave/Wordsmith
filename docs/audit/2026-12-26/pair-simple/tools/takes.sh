#!/bin/bash
# takes.sh <tag> "<kind:seed:react[:flag]> ..." : film takes of both kinds at once (at most 4): kind pair or pair-far, seed, the hand's quickness in seconds, one more flag of the game (whirls=3)
S=${PAIR_TMP:-/tmp/pair}; mkdir -p $S; cd $(git rev-parse --show-toplevel); tag=$1; export SKIP=2 RATE=${RATE:-900k} SHARED=1
[ -e godot/override.cfg ] && { echo "override.cfg is there"; exit 1; }
printf '[display]\nwindow/size/viewport_width=1266\nwindow/size/viewport_height=584\n[editor]\nmovie_writer/mjpeg_quality=0.93\n' > godot/override.cfg
trap 'rm -f godot/override.cfg' EXIT
for q in $2; do IFS=: read k sd re ex <<< "$q"; n=${tag}_${k}_${sd}_${re#0.}${ex//[^a-z0-9]/}; rm -rf $S/fm_$n; tools/clean_film.sh $k $S/fm_$n --seed=$sd --react=$re ${ex:+--$ex} > $S/fm_$n.txt 2>&1 & sleep 2; done; wait
for q in $2; do IFS=: read k sd re ex <<< "$q"; n=${tag}_${k}_${sd}_${re#0.}${ex//[^a-z0-9]/}; echo "== $n react $re $ex"; tail -3 $S/fm_$n.txt; done
echo DONE
