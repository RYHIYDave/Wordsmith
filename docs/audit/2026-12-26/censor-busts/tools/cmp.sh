#!/bin/bash
# cmp.sh <film log> <seed log>: where the film leaves the chosen fight
f() { grep -a "^CENSFIGHT  " $1 | sed 's/picture [0-9]*: //'; }
n=$(f $1 | wc -l); diff <(f $1) <(f $2 | head -$n) | head -${3:-6} | cut -c1-150; echo "$n lines compared, up to: $(f $1 | tail -1 | cut -c10-60)"
