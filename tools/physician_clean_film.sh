#!/bin/bash
# THE PHYSICIAN'S WHOLE FIGHT ON FILM WITH NOTHING ON THE GLASS (check_physician_fight.gd `_film`): in at his door, his entrance, the fight, his end and a second of quiet; one run.
#   tools/physician_clean_film.sh close|far <out dir> [more game flags: they win over its own]     close: the Warrior beside him; far: the Ranger, six to eight tiles off
# In <out dir>: film.mp4 (1266 x 584, its sound at -17 LUFS), sounds.json, fight_music.m4a, run.log (tools/clean_film.py cuts them). NOFILM=1: the run alone, without a picture (its log).
# PROJ=<dir>: another copy of the project. RATE=950k: so many bits a second. Needs the project imported.
KIND=$1; OUT=$(realpath -m "$2"); shift 2; TOOLS=$(cd "$(dirname "$0")" && pwd); cd "${PROJ:-$TOOLS/../godot}" || exit 1; mkdir -p "$OUT/raw"
A="--only=physicianfight --what=fight --asfilm=1 --barefilm=1 --bossintros=1 --newfights=physician --placesanew=14 --heroes6=1 --heroes6open=1 --swipeholdall=1 --paintedmoves=1 --heroglowbehind=1 --swipetrue=1 --heroedge=1 --crowdblows=1 --warrioranew=1 --warriormoves=1 --citysmall=1 --words=power --behind=power --after=9.6 --secs=150"
[ "$KIND" = far ] && A="$A --hand=far --cls=ranger" || A="$A --cls=warrior"
if [ -n "$NOFILM" ]; then
  XDG_DATA_HOME="$OUT/raw/data" timeout ${LONGEST:-600} godot --headless --path . --fixed-fps 30 -- "$@" $A --shots="$OUT/raw" --phone=1266x585 --touch=1 > "$OUT/run.log" 2>&1
else
  [ -e override.cfg ] && [ -z "$SHARED" ] && { echo "override.cfg is there already"; exit 1; }
  [ -z "$SHARED" ] && { trap 'rm -f override.cfg' EXIT; printf '[display]\nwindow/size/viewport_width=1266\nwindow/size/viewport_height=584\n[editor]\nmovie_writer/mjpeg_quality=0.93\n' > override.cfg; }
  XDG_DATA_HOME="$OUT/raw/data" timeout ${LONGEST:-1500} xvfb-run -a godot --path . --rendering-driver opengl3 --resolution 1266x585 --fixed-fps 30 --write-movie "$OUT/raw/f.avi" -- "$@" $A --shots="$OUT/raw" --phone=1266x585 --touch=1 > "$OUT/run.log" 2>&1
fi
grep -E "SCRIPT ERROR|SHADER ERROR" -A1 "$OUT/run.log" | sort | uniq -c | sort -rn | head -6
grep -E "PHFIGHT (T  *[0-9.]* END|FAR|his entrance|FROM|he fell)" "$OUT/run.log"
[ -n "$NOFILM" ] || python3 "$TOOLS/clean_film.py" "$OUT/raw" "$OUT"
