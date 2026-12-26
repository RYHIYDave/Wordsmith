#!/bin/bash
# THE ROLL, THE FILM (godot/scripts/film_free_roll.gd): tools/free_roll_film.sh <out dir> [scene ...]; every scene a true fight in a real horde on a new floor, true life, nobody helped; first
# the plain roll, out of a blow and twice in a row, then the bigger ones. Bare, with the game's own sound. Two halves: the scenes taken (RUN=<dir>, only those named, or all), then all
# laid one behind the other by tools/free_roll_film_cut.py: <out dir>/the_roll.mp4 and sounds.json. JOBS=4 scenes at a time; SCENES=<file> other scenes than these.
OUT=$(realpath -m "$1"); shift; HERE=$(cd "$(dirname "$0")/.." && pwd); export RUN=$(realpath -m "${RUN:-/tmp/free_roll_film}"); mkdir -p "$OUT" "$RUN"; cd "$HERE/godot"
export NEW="$(grep '^NEW=' ../tools/six_crowd_film.sh | sed 's/NEW="//;s/"$//') --tinkdragons=1"
# name|hero|talents|kind|which way|floor|seconds|before|more flags
cat > "$RUN/scenes.txt" <<'S'
01_plain|warrior||plain|thin|4|5.6|1.3|
02_rocket|tinkerer|bombsaway,rollbomb|rocket|land|9|4.5|1.3|
03_shadow|demon|dmpursuit|shadow|thick|13|4.2|1.2|
04_cannonball|cannoneer|cnkick|cannonball|land|16|4.8|1.2|
05_jump|brawler|vlightfeet,vfirestarter|jump|land|7|4.2|1.2|
06_warp|mage|flamewarp,stormwarp,frostwarp|warp|land|16|4.1|1.2|
07_dash|assassin|asthrough|dash|thick|6|3.3|1.1|
08_gone|assassin|asshadow|gone|thin|13|4.6|0.8|
09_thrust|warrior|thickskin,rollthrust|thrust|lunge|4|5.9|0.6|--from=2.4
10_trap|ranger|lightstep,minefield,fleet,rolltumble|trap|thin|9|4.2|1.2|
11_rush|cleric|clpush|rush|thick|4|3.6|1.2|
12_swap|necromancer|ncswap|swap|dead|16|3.7|0.9|
13_sidestep|gladiator|glside|sidestep|thin|6|3.5|0.8|
14_load|spellslinger|ssload|load|thin|7|6.2|0.8|--from=2.7
S
[ -n "$SCENES" ] && cp "$SCENES" "$RUN/scenes.txt"
[ -e override.cfg ] || { printf '[display]\nwindow/size/viewport_width=1266\nwindow/size/viewport_height=584\n' > override.cfg; MINE=1; }
while IFS='|' read -r n rest; do [ $# -gt 0 ] && [[ " $* " != *" $n "* ]] && continue; echo "$n|$rest"; done < "$RUN/scenes.txt" | xargs -d '\n' -P ${JOBS:-4} -I{} bash -c '
IFS="|" read -r n who tal turn go fl secs before more <<< "{}"; mkdir -p "$RUN/$n"
timeout 500 xvfb-run -a godot --path . --rendering-driver opengl3 --resolution 1266x585 --fixed-fps 30 --write-movie "$RUN/$n/f.avi" -- --only=freerollfilm --who=$who --cls=$who --talents=$tal --turn=$turn --go=$go --floors=$fl \
  --size=40 --most=40 --plain=1 --secs=$secs --before=$before --zoom=${ZOOM:-1.6} $NEW $more --shots="$RUN/$n" --phone=1266x585 --touch=1 > "$RUN/$n/log.txt" 2>&1
grep -hE "^FILM .*(roll:|gone|ends)|SCRIPT ERROR|Parse Error|CROWD WRONG" "$RUN/$n/log.txt" | cut -c1-150 | sed "s/^/$n /"'
[ -n "$MINE" ] && rm -f override.cfg
python3 "$HERE/tools/free_roll_film_cut.py" "$RUN" "$OUT"
