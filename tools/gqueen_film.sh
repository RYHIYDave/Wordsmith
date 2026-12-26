#!/bin/bash
# THE QUEEN OF GLASS'S WHOLE FIGHT ON FILM, BARE, one run of the running game: her entrance, the fight, her end and two seconds after it (check_gqueen_fight.gd `--what=film`).
#   tools/gqueen_film.sh close|far <out dir> [more game flags: they win over its own]
# In <out dir>: film.mp4 (1266 x 584, its sound), sounds.json, fight_music.m4a, run.log. NOFILM=1: the run alone, its log. PEEK=1 with it: a small picture a second (far). RATE=1150k. Needs the project imported.
# Two films side by side: SHARED=1 for the second (it uses the first's film size and leaves it).
KIND=$1; OUT=$(realpath -m "$2"); shift 2; cd "$(dirname "$0")/../godot"; mkdir -p "$OUT"; RUN=$OUT/raw; mkdir -p "$RUN"
NEW="--barefilm=1 --gqueenfight=1 --gqueenanewintro=1 --placesanew=18 --bossintros=1 --heroes6=1 --heroes6open=1 --swipeholdall=1 --paintedmoves=1 --heroglowbehind=1 --swipetrue=1 --heroedge=1 --warrioranew=1 --warriormoves=1"
case $KIND in
  close) A="--cls=warrior --rangedhand=watch";;
  far) A="--cls=ranger --rangedhand=far";;
esac
if [ -z "$SHARED" ] && [ -z "$NOFILM" ]; then
  [ -e override.cfg ] && { echo "override.cfg is there already"; exit 1; }
  trap 'rm -f override.cfg' EXIT
  printf '[display]\nwindow/size/viewport_width=1266\nwindow/size/viewport_height=584\n[editor]\nmovie_writer/mjpeg_quality=0.93\n' > override.cfg
fi
[ -z "$NOFILM" ] && W="--write-movie $RUN/f.avi"
XDG_DATA_HOME="$RUN/data" timeout ${LONGEST:-1500} xvfb-run -a godot --path . --rendering-driver opengl3 --resolution 1266x585 --fixed-fps 30 $W -- "$@" --only=gqueenfight --what=film $A $NEW --shots="$RUN" --phone=1266x585 --touch=1 > "$OUT/run.log" 2>&1
grep -E "SCRIPT ERROR|SHADER ERROR|^ERROR" -A1 "$OUT/run.log" | sort | uniq -c | sort -rn | head -6
grep -E "^GQWHOLE|^FILM|ENTRANCE" "$OUT/run.log"
[ -n "$NOFILM" ] && exit
WHOSE=gqueen python3 ../tools/clean_film.py "$RUN" "$OUT"
