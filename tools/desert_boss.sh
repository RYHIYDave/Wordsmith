#!/bin/bash
# HOW LONG A BOSS OF THE PORTAL'S LASTS, nobody looking (check_desert_floors.gd --headless; the hero never falls: what he would have lost is counted): tools/desert_boss.sh <out dir> <card> <warrior|ranger|...> [seconds]
OUT=$(realpath -m "$1"); mkdir -p "$OUT"; cd "$(dirname "$0")/.."; X=$(mktemp -d)
XDG_DATA_HOME=$X timeout ${SECS:-110} godot --headless --path ${GAME:-godot} --fixed-fps 30 -- --only=desertfloors --portalrun=1 --splash=0 --phone=1266x585 --touch=1 --shop=fake --ad=fake --truehand=1 \
  --newfights=done --hordes=1 --placesanew=all --whole=$2 --cls=$3 --seed=${SEED:-1} --lv=${LV:-12} --shots="$OUT" --boss=${4:-150} --each=2 > "$OUT/$2_$3.log" 2>&1
rm -rf "$X"; echo "$2 $3: $(grep -hE '^DESERT ( |boss)|SCRIPT ERROR' "$OUT/$2_$3.log" | sort -u -r | head -8 | cut -c8-130 | tr '\n' '|')"
