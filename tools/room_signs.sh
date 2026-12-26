#!/bin/bash
# WHERE A BOSS WILL STRIKE, SAID BY THE ROOM, IN STILLS: tools/room_signs.sh <dir> <warden|headsman|unfinished|king|stag> <move[:shares+..[:how far off[:which way]]],...> [more flags]
# Each at half its warning if nothing else is said, and the same picture without boss and hero (godot/scripts/check_room_signs.gd). His own check sets him up.
OUT=$(realpath -m "$1"); K=$2; W=$3; shift 3; cd "$(dirname "$0")/.."; mkdir -p "$OUT"
export WS_OPEN=1 WS_PROFILE_CLS=${CLS:-ranger} WS_RK_FIGHTS=1 WS_AM_FIGHTS=1 WS_WF_CLS=${CLS:-ranger} WS_WF_SEEDS=1 WS_WF_PLAYERS=good XDG_DATA_HOME="$OUT/data_$K"; mkdir -p "$XDG_DATA_HOME"
case $K in
  warden) C="--only=wardenfight";;
  unfinished) C="--only=unfinishedfight --what=fights --heroes=${CLS:-ranger} --players=good --n=1 --seed=17";;
  headsman) C="--only=headsmanfight --what=fights --heroes=${CLS:-ranger} --players=good --n=1 --seed=17";;
  king) C="--only=ratkingdeadly --boss=gking --hands=middling --bossintros=0";;
  *) C="--only=ratkingdeadly --boss=$K --hands=middling --bossintros=0";;
esac
timeout ${SECS:-240} xvfb-run -a godot --path godot --rendering-driver opengl3 --fixed-fps 30 -- --shots="$OUT" --phone=1266x585 --touch=1 --newfights=$K --placesanew=all --roomsigns=${ON:-1} --signs="$W" $C "$@" > "$OUT/$K.log" 2>&1
grep -E "^SIGN|SCRIPT ERROR|SHADER ERROR|Parse Error" "$OUT/$K.log" | cut -c1-200 | sort | uniq -c | sort -rn | head -${LINES_:-14}
