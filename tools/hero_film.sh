#!/bin/bash
# One new hero in the running game, 18 to 24 seconds, the picture bare, with its sound (film_hero.gd): tools/hero_film.sh <cannoneer|assassin|necromancer|tinkerer> <out dir> [more game flags]
#   writes <out dir>/<hero>.mp4, sounds.json (every sound: t, name, file, pitch, db, who) and fight_music.m4a (the music alone).   KEEP=<dir>: the raw film and the log stay there
WHO=$1; OUT=$(realpath -m "$2"); shift 2; HERE=$(cd "$(dirname "$0")/.." && pwd); RUN=${KEEP:-$(mktemp -d)}; mkdir -p "$OUT" "$RUN"; RUN=$(realpath "$RUN")
case $WHO in
  cannoneer) STAGE="--floor=floor11 --spot=91.5,61.5 --guests=floor2v3 --kinds=${KINDS:-skeleton,archer,skeleton,cultist}";;
  cannoneer_walks) WHO=cannoneer; STAGE="--scene=walks --floor=floor11 --spot=95,58 --guests=floor2v3 --kinds=skeleton,archer,skeleton,cultist";;
  cleric_swold) WHO=cleric; STAGE="--scene=swold --floor=floor6 --laying=floor6v3_n2 --spot=${SPOT:-108,74} --way=-8 --kinds=${KINDS:-dagger,cultist}";;
  assassin) STAGE="--floor=floor6 --laying=floor6v3_n2 --spot=${SPOT:-108,74} --way=-8 --kinds=${KINDS:-dagger,cultist}";;
  necromancer) STAGE="--floor=floor13 --spot=${SPOT:-28.7,82.7} --guests=floor7v3 --kinds=${KINDS:-cultist,dagger,cultist,priest}";;
  tinkerer) STAGE="--scene=wild --floor=floor6 --laying=floor6v3_n2 --spot=${SPOT:-63.6,105.2} --kinds=${KINDS:-cultist,dagger,firepot,chanter}";;
  # (her salvo made anew: clockwork dragons)
  tinkerer_dragons) WHO=tinkerer; STAGE="--scene=${SCENE:-dragons} --barefilm=1 --tinkdragons=1 --floor=${FLOOR:-floor9} --spot=${SPOT:-60,60} --kinds=${KINDS:-dagger,cultist,wolf,deer}";;
esac
[ -n "$WHERE" ] && STAGE=$WHERE
NEW="--heroes6=1 --heroes6open=1 --swipeholdall=1 --warrioranew=1 --warriormoves=1 --paintedmoves=1 --rangeranew=1 --mageanew=1 --brawleranew=1 --tinkereranew=1 --tinkturrets=1 --demonhero=1 --swipetrue=1 --fireanew=1 --cardstrue=1 --talentstrue=1 --heroedge=1 --crowdblows=1 --heroglowbehind=1 --placesanew=all --newfights=done --deadanew=1 --cultanew=1 --mountainsmall=1 --mountaintwo=1 --dancersanew=1 --citysmall=1 --citytwo=1 --palacesmall=1 --palaceguards=1 --smalltrolls=1 --itemsanew=1 --bossintros=0"
cd "$HERE/godot"
# (several of these may run beside one another: the first to come lays the file, the last takes it away)
[ -e override.cfg ] || printf '[display]\nwindow/size/viewport_width=1266\nwindow/size/viewport_height=584\n' > override.cfg
timeout 900 xvfb-run -a godot --path . --rendering-driver opengl3 --resolution 1266x585 --fixed-fps 30 --write-movie "$RUN/f.avi" -- \
  --only=herofilm --cls=$WHO $NEW $STAGE "$@" --shots="$RUN" --phone=1266x585 --touch=1 > "$RUN/log.txt" 2>&1
pgrep -f "only=herofilm" > /dev/null || rm -f override.cfg
grep -E "^FILM |SCRIPT ERROR|^SPOT|^LIVES|^NOTE|Parse Error" "$RUN/log.txt" | cut -c1-300 | sort | uniq -c | sort -k3,3n | head -40
python3 "$HERE/tools/hero_film_cut.py" "$RUN" "$OUT" "$WHO"
