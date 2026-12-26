#!/bin/bash
# seeds.sh <outdir> <far 0|1> <hero> <seeds...>: the film's fight, nothing drawn, one line each
S=${S:-/tmp/censor}; O=$1; F=$2; H=$3; shift 3
for s in "$@"; do (I=1 TAG=_$s T=${T:-300} $S/run.sh fight $O --fast=1 --secs=${SECS:-170} --barefilm=1 --words=${WORDS:--,power,-} --strength=power --harder=${HARDER:-1.2} --seed=$s --far=$F --hero=$H >/dev/null 2>&1) & sleep 1; done; wait
for s in "$@"; do L=$S/$O/fight_$s.log; echo "seed $s: $(grep -a "CENSFIGHT FROM" $L | cut -d: -f2 | cut -c1-40) | $(grep -a "^CENSFIGHT [0-9]" $L | tail -1 | cut -c11-200)"; grep -a "COUNTS" $L | cut -c10-460; grep -a "BOTH IN\|HE IS SEEN\|REACHED\|he stands there\|PASSED\|strokes and rides" $L | cut -c10-230; grep -a "SCRIPT ERROR" $L | sort | uniq -c | head -3; done
