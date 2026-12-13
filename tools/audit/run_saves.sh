#!/bin/bash
# AUDIT ONLY: the saved game in stages (godot/scripts/audit/audit_save.gd), one XDG_DATA_HOME kept between the app's runs.
OUT=${OUT:-/tmp/claude-0/s/746018829316/scratchpad/runs}/saves; rm -rf $OUT; mkdir -p $OUT/xdg
cd "$(dirname "$0")/../../godot"
F=$OUT/xdg/godot/app_userdata/Wordsmith/wordsmith_save.json
g() { XDG_DATA_HOME=$OUT/xdg timeout 600 xvfb-run -a godot --path . --rendering-driver opengl3 --fixed-fps 30 -- --cls=warrior --shots=$OUT --phone=1266x585 --only=audit_save "$@"; }
WS_SAVE_STAGE=write g > $OUT/1_write.txt 2>&1
cp $F $OUT/after_write.json
WS_SAVE_STAGE=read g > $OUT/2_read.txt 2>&1
cp $OUT/after_write.json $F
WS_SAVE_STAGE=cost g > $OUT/3_cost.txt 2>&1
cp $OUT/after_write.json $F
head -c $(( $(stat -c %s $F) / 2 )) $OUT/after_write.json > $F
WS_SAVE_STAGE=cut g > $OUT/4_cut.txt 2>&1
cp $F $OUT/after_cut.json
cp $OUT/after_write.json $F
WS_SAVE_STAGE=hardcore g > $OUT/5_hardcore.txt 2>&1
cp $F $OUT/after_hardcore.json
grep -h "SAVEAUDIT\|SAVE \|SCRIPT ERROR" $OUT/*.txt
