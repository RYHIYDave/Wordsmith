#!/bin/bash
# A BOSS'S WHOLE FIGHT ON FILM WITH NOTHING ON THE GLASS (godot/scripts/bare_film.gd), one run of the running game: his entrance, the fight, his end and two seconds after it.
#   tools/clean_film.sh crier|cantor|pair <out dir> [more game flags: they win over its own]      fought up close (the Cantor: by the Ranger beside him)
#   tools/clean_film.sh crier-far|cantor-far|pair-far <out dir> [...]      fought by one who keeps six to eight tiles away (check_from_far.gd); --cls=mage: by whom
#   tools/clean_film.sh crier-horn <out dir>      a shout of his that fails, twice, from two sides, some fifteen seconds
# In <out dir>: film.mp4 (1266 x 584, its sound), sounds.json (every sound: t, name, db, who), fight_music.m4a (the music alone), run.log. NOFILM=1: the run alone, its log (faster).
# SHARED=1: another run beside this one keeps the project's film size. RATE=1150k: so many bits a second. Needs the project imported.
KIND=$1; OUT=$(realpath -m "$2"); shift 2; cd "$(dirname "$0")/../godot"; mkdir -p "$OUT"; RUN=$OUT/raw; mkdir -p "$RUN"
NEW="--barefilm=1 --newfights=1 --placesanew=all --bossintros=1 --heroes6=1 --heroes6open=1 --swipeholdall=1 --paintedmoves=1 --heroglowbehind=1 --swipetrue=1 --fireanew=1 --cardstrue=1 --talentstrue=1 --heroedge=1 --crowdblows=1 --warrioranew=1 --warriormoves=1 --citysmall=1 --citytwo=1"
case $KIND in
  crier) A="--only=crierfight --what=play --hand=film --cls=warrior --asfilm=1 --crierintro=1";;
  crier-horn) A="--only=crierfight --what=horn --cls=warrior --asfilm=1";;
  cantor) A="--only=cantorfights --what=film --cls=ranger";;
  pair) A="--only=fromfar --what=film --boss=scraper --near=1 --cls=warrior --words=swift --behind=none --whirls=2 --focus=quill --react=0.6";;
  crier-far) A="--only=fromfar --what=film --boss=crier --crierintro=1 --cls=spellslinger";;
  cantor-far) A="--only=fromfar --what=film --boss=cantor --cls=mage";;
  pair-far) A="--only=fromfar --what=film --boss=scraper --cls=ranger --words=bare --half=5 --react=0.6";;
esac
if [ -z "$SHARED" ]; then
  [ -e override.cfg ] && { echo "override.cfg is there already"; exit 1; }
  trap 'rm -f override.cfg' EXIT
  printf '[display]\nwindow/size/viewport_width=1266\nwindow/size/viewport_height=584\n[editor]\nmovie_writer/mjpeg_quality=0.93\n' > override.cfg
fi
[ -z "$NOFILM" ] && W="--write-movie $RUN/f.avi"
XDG_DATA_HOME="$RUN/data" timeout ${LONGEST:-1500} xvfb-run -a godot --path . --rendering-driver opengl3 --resolution 1266x585 --fixed-fps 30 $W -- "$@" $A $NEW --shots="$RUN" --phone=1266x585 --touch=1 > "$OUT/run.log" 2>&1
grep -E "SCRIPT ERROR" -A1 "$OUT/run.log" | sort | uniq -c | sort -rn | head -6
[ -n "$NOFILM" ] && exit
python3 ../tools/clean_film.py "$RUN" "$OUT"
