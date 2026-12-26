#!/bin/bash
# The Chained One on his shore, filmed: one run, the phone's whole picture, bare, with sound (shore/check_shore.gd `--shorefilm=1`). Needs the project imported.
#   tools/shore_film.sh <out.mp4> [game flags: --hand=good --seed=34 up close; --cls=ranger --hand=good --rangedhand=far --fromfar=1 from far]        FROM=<frame> where the film begins (else a little after the hero is in), MB=11.6 how big
# The four that live there (shorefolk/check_shorefolk.gd):  WHO="the monsters" ARGS="--only=shorefolk --chainedshore=1 --lastmooring=1 --hordes=1 --what=film" tools/shore_film.sh <out.mp4>
# Beside it: <out>_sounds.json, every sound of it. RUN=<dir> keeps the run there; CUT=1 only cuts that run again.
OUT=$(realpath -m "$1"); shift; cd "$(dirname "$0")/.."; RUN=${RUN:-$(mktemp -d)}; mkdir -p "$(dirname "$OUT")"
if [ -z "$CUT" ]; then rm -rf "$RUN/f"; mkdir -p "$RUN/f"
timeout 3000 xvfb-run -a godot --path godot --rendering-driver opengl3 --fixed-fps 30 --write-movie "$RUN/s.avi" -- ${ARGS:---only=chainedshore --chainedshore=1 --farsigns=1 --bossintros=1 --what=play --shorefilm=1} --frames="$RUN/f" --soundlog="$RUN/sounds.json" --shots="$RUN" --phone=1266x585 --touch=1 "$@" > "$RUN/log.txt" 2>&1; fi
A=$(ls "$RUN/f" | head -1 | tr -dc 0-9 | sed 's/^0*//'); FROM=${FROM:-$((A + 4))}; T=${LONG:+-t $LONG}
IN=(-framerate 30 -start_number $FROM -i "$RUN/f/f_%05d.jpg" -ss "$(python3 -c "print($FROM/30)")" -i "$RUN/s.avi" -map 0:v -map 1:a $T -vf "crop=1266:584:0:0")
# (its loudness: about -17 LUFS, its highest peak under -1 dB)
G=$(ffmpeg -hide_banner "${IN[@]}" -af ebur128 -f null - 2>&1 | grep "I:" | tail -1 | grep -o "[-0-9.]*" | head -1); D=$(python3 -c "print(round(-17-($G),2))")
V=(-c:v libx264 -preset slow -pix_fmt yuv420p); SND=(-af "volume=${D}dB,alimiter=limit=0.84:level=false" -c:a aac -b:a 128k -shortest -movflags +faststart)
# (as good as so many megabytes let it be, in two passes: MB=11.6)
SEC=$(python3 -c "import os; n=len(os.listdir('$RUN/f'))-($FROM-$A); print(min(n/30, float('${LONG:-9999}')))"); RATE=$(python3 -c "print(int((${MB:-11.6}*8000-128*$SEC)/$SEC))")
( cd "$RUN" && ffmpeg -v error -y "${IN[@]}" "${V[@]}" -b:v ${RATE}k -pass 1 -an -f null /dev/null && ffmpeg -v error -y "${IN[@]}" "${V[@]}" -b:v ${RATE}k -pass 2 "${SND[@]}" "$OUT" )
ffprobe -v error -show_entries format=duration,size -of csv "$OUT"; ffmpeg -hide_banner -i "$OUT" -af ebur128=peak=true -f null - 2>&1 | grep "I:\|Peak:" | tail -2
python3 - "$RUN/sounds.json" $FROM "${OUT%.mp4}_sounds.json" <<'P'
import json, sys
from collections import Counter
import os
WHO = os.environ.get('WHO', 'the Chained One')
q = json.load(open(sys.argv[1]))['log']; f = int(sys.argv[2])
def who(s):
    by = ' '.join(s.get('by') or [])
    return 'the hero' if 'hero' in by or 'kit' in by or 'quiver' in by or 'arrow' in by else WHO if s.get('act') or 'shorefolk' in by or 'horde' in by or 'rabble' in by or 'chained' in by or 'shore' in by or 'boss_cine' in by or 'monster.gd' in by else 'the game'
q = [{**{a: b for a, b in s.items() if a in ('name', 'file', 'pitch', 'db')}, 'who': who(s), 't': round((s['at'] - f) / 30, 2)} for s in q if s['at'] >= f]
json.dump(q, open(sys.argv[3], 'w'), indent=0); T = max(1, q[-1]['t']) if q else 1
his = [s for s in q if not str(s.get('who', '')).startswith('the hero')]
print(f"{len(q) / T:.1f} sounds a second, not the hero's {len(his) / T:.2f}; most often {Counter(s['name'] for s in q).most_common(6)}; not the hero's {Counter(s['name'] for s in his).most_common(14)}")
P
grep -a "SCRIPT ERROR" -A1 "$RUN/log.txt" | sort | uniq -c | head -4; grep -a "SHOREFILM\|SHORE MET" "$RUN/log.txt" | cut -c1-300; echo "run kept in $RUN"
