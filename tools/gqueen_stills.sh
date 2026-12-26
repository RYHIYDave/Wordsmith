#!/bin/bash
# EIGHT MOMENTS OF THE QUEEN OF GLASS'S FIGHT AND HER SIGNS, staged in the running game (check_gqueen_fight.gd `--what=stills`), three runs side by side:
#   tools/gqueen_stills.sh <out dir> [the game's folder: godot] [poses, by comma, for one run alone]          its log: <out dir>/run.log
OUT=$(realpath -m "$1"); G=$(realpath "${2:-$(dirname "$0")/../godot}"); mkdir -p "$OUT"; export OUT G
NEW="--barefilm=1 --gqueenfight=1 --placesanew=18 --swipeholdall=1 --paintedmoves=1 --heroglowbehind=1 --swipetrue=1 --heroedge=1 --warrioranew=1 --warriormoves=1"; export NEW
one() { XDG_DATA_HOME="$OUT/data_$1" timeout 420 xvfb-run -a godot --path "$G" --rendering-driver opengl3 --fixed-fps 30 -- --only=gqueenfight --what=stills --pose=$2 $NEW --shots="$OUT" --phone=1266x585 --touch=1 > "$OUT/log_$1" 2>&1; }
export -f one
if [ -n "$3" ]; then one 1 "$3"; else one 1 m1,m2,m3,m4,fly & one 2 m5,m6,into,falls,tug & one 3 aim,m7,lash,m8 & wait; fi
cat "$OUT"/log_? > "$OUT/run.log"; grep -h "GQSTILLS done\|hall middle" "$OUT/run.log" | sort | uniq -c; grep -h -A1 "SCRIPT ERROR\|SHADER ERROR" "$OUT/run.log" | sort | uniq -c | sort -rn | head -12
