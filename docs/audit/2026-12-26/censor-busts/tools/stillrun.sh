#!/bin/bash
S=${S:-/tmp/censor}
I=1 T=400 $S/run.sh entrance t1 --clean=1 --at=3.1,3.45,5.96,6.0,6.02,6.04,6.06,6.08,6.1,6.14
T=400 $S/run.sh stroke t3 --clean=1 --group=3 --turn=0.35 --aside=3.2,0.4 --at=0.05,0.09,0.12,0.15,0.18,0.22,0.3
T=400 $S/run.sh heads t4 --clean=1
T=400 $S/run.sh bodies t5 --clean=1 --dark=1
T=400 $S/run.sh hall t6 --clean=1 --zoom=3.2 --boss_at=33,22.5 --hero_at=36.9,39.2
T=400 $S/run.sh cross t7 --clean=1
echo STILLSDONE
