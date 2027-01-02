#!/bin/bash
# STILLS OF A DESERT FLOOR as the phone shows it (check_desert_floors.gd): tools/desert_floors.sh <out dir> <card> [--spots=x:y,... | --boss=40 | --nohud=1 ...]
OUT=$(realpath -m "$1"); C=$2; shift 2; mkdir -p "$OUT"; cd "$(dirname "$0")/.."; X=$(mktemp -d)
XDG_DATA_HOME=$X timeout ${SECS:-600} xvfb-run -a godot --path ${GAME:-godot} --rendering-driver opengl3 --fixed-fps 30 -- --only=desertfloors --portalrun=1 --splash=0 --phone=1266x585 --touch=1 --shop=fake --ad=fake \
  --newfights=done --hordes=1 --placesanew=all --whole=$C --cls=${CLS:-warrior} --seed=${SEED:-1} --lv=${LV:-12} --shots="$OUT" "$@" > "$OUT/$C.log" 2>&1
rm -rf "$X"; rm -f "$OUT"/fr_*.jpg; grep -E '^DESERT|SCRIPT ERROR|^ERROR' -A1 "$OUT/$C.log" | grep -v '^--\|custom_samplers\|_dump_node\|leaked\|ERR_CANT_OPEN\|GLES3\|at exit\|PLAYFILM' | sort | uniq -c | sort -rn | head -${LINES_:-14} | cut -c1-260
