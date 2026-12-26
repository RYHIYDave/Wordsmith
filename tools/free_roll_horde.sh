#!/bin/bash
# EACH BIGGER ROLL ONCE IN A REAL HORDE, PICTURES (godot/scripts/film_free_roll.gd --stills=1): tools/free_roll_horde.sh <out dir> [names ...]; floor 2, forty round him, their true
# life, nobody helped. Six pictures of the whole screen each: just before it, in it, after it; laid together in <out dir>/<name>.png. JOBS=4 at a time, FLOOR=2, SIZE=40.
OUT=$(realpath -m "$1"); shift; mkdir -p "$OUT"; HERE=$(cd "$(dirname "$0")/.." && pwd); cd "$HERE/godot"
export OUT FLOOR=${FLOOR:-2} SIZE=${SIZE:-40}
export NEW="$(grep '^NEW=' ../tools/six_crowd_film.sh | sed 's/NEW="//;s/"$//') --tinkdragons=1"
ALL="thrust:warrior:thickskin,rollthrust:thick trap:ranger:lightstep,minefield,fleet,rolltumble:thin warp:mage:flamewarp,stormwarp,frostwarp:thick rocket:tinkerer:bombsaway,rollbomb:land shadow:demon:dmpursuit:thick
curse:warlock:branded,rollshadow,phantomstep:thick jump:brawler:vlightfeet,vfirestarter:land shoulder:brawler:rollshoulder:thick swap:necromancer:ncswap:thin dash:assassin:asthrough:thick gone:assassin:asshadow:thin
cannonball:cannoneer:cnkick:land barrel:cannoneer:cnleave:thin sidestep:gladiator:glside:thin rush:cleric:clpush:thick load:spellslinger:ssload:thin"
for q in $ALL; do n=${q%%:*}; [ $# -gt 0 ] && [[ " $* " != *" $n "* ]] && continue; echo "$q"; done | xargs -P ${JOBS:-4} -I{} bash -c '
IFS=: read -r n who tal go <<< "{}"
timeout 300 xvfb-run -a godot --path . --rendering-driver opengl3 --resolution 1266x585 --fixed-fps 30 -- --only=freerollfilm --who=$who --cls=$who --talents=$tal --turn=$n --go=$go --name=$n --stills=1 --plain=1 --secs=${SECS:-3} --floors=$FLOOR --size=$SIZE --most=$SIZE $NEW --shots="$OUT" --phone=1266x585 --touch=1 > "$OUT/$n.log" 2>&1
grep -hE "^FILM .*(roll:|ends)|SCRIPT ERROR|Parse Error|CROWD WRONG" "$OUT/$n.log" | sort | uniq -c | cut -c1-200 | sed "s/^/$n /"'
python3 - "$OUT" <<'P'
import glob,os,sys
from PIL import Image
D=sys.argv[1]
for f in glob.glob(D+'/*_0.png'):
    n=os.path.basename(f)[:-6]; ims=[Image.open(f'{D}/{n}_{i}.png').convert('RGB') for i in range(6) if os.path.exists(f'{D}/{n}_{i}.png')]
    w,h=ims[0].size; cw,ch=min(w,760),min(h,440); o=Image.new('RGB',(cw*3,ch*2))
    for i,m in enumerate(ims): o.paste(m.crop(((w-cw)//2,(h-ch)//2,(w+cw)//2,(h+ch)//2)),(cw*(i%3),ch*(i//3)))
    o.save(f'{D}/{n}.png')
P
