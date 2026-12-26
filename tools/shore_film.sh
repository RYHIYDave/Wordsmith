#!/bin/bash
# The Chained One on his shore, filmed: one run, the phone's whole picture, bare, with sound (shore/check_shore.gd `--film=1`). Needs the project imported.
#   tools/shore_film.sh <out.mp4> [game flags, e.g. --cls=ranger --hand=shy --share=0.95 --seed=3]        FROM=<frame> where the film begins (else a little after the hero is in), CRF=24
# Beside it: <out>_sounds.json, every sound of it. RUN=<dir> keeps the run there; CUT=1 only cuts that run again.
OUT=$(realpath -m "$1"); shift; cd "$(dirname "$0")/.."; RUN=${RUN:-$(mktemp -d)}; mkdir -p "$(dirname "$OUT")"
if [ -z "$CUT" ]; then rm -rf "$RUN/f"; mkdir -p "$RUN/f"
timeout 3000 xvfb-run -a godot --path godot --rendering-driver opengl3 --fixed-fps 30 --write-movie "$RUN/s.avi" -- --only=chainedshore --chainedshore=1 --farsigns=1 --bossintros=1 --what=play --film=1 --frames="$RUN/f" --soundlog="$RUN/sounds.json" --shots="$RUN" --phone=1266x585 --touch=1 "$@" > "$RUN/log.txt" 2>&1; fi
A=$(ls "$RUN/f" | head -1 | tr -dc 0-9 | sed 's/^0*//'); FROM=${FROM:-$((A + 4))}; T=${LONG:+-t $LONG}
IN=(-framerate 30 -start_number $FROM -i "$RUN/f/f_%05d.jpg" -ss "$(python3 -c "print($FROM/30)")" -i "$RUN/s.avi" -map 0:v -map 1:a $T -vf "crop=1266:584:0:0")
# (its loudness: about -17 LUFS, its highest peak under -1 dB)
G=$(ffmpeg -hide_banner "${IN[@]}" -af ebur128 -f null - 2>&1 | grep "I:" | tail -1 | grep -o "[-0-9.]*" | head -1); D=$(python3 -c "print(round(-17-($G),2))")
ffmpeg -v error -y "${IN[@]}" -c:v libx264 -preset slow -pix_fmt yuv420p -crf ${CRF:-24} -af "volume=${D}dB,alimiter=limit=0.84:level=false" -c:a aac -b:a 128k -shortest -movflags +faststart "$OUT"
ffprobe -v error -show_entries format=duration,size -of csv "$OUT"; ffmpeg -hide_banner -i "$OUT" -af ebur128=peak=true -f null - 2>&1 | grep "I:\|Peak:" | tail -2
python3 - "$RUN/sounds.json" $FROM "${OUT%.mp4}_sounds.json" <<'P'
import json, sys
from collections import Counter
q = json.load(open(sys.argv[1]))['log']; f = int(sys.argv[2]); print(q[0] if q else '-')
k = 'frame' if q and 'frame' in q[0] else 't'
q = [{**{a: b for a, b in s.items() if a in ('name', 'file', 'pitch', 'db', 'who')}, 't': round((s[k] - f) / 30, 2)} for s in q if s[k] >= f]
json.dump(q, open(sys.argv[3], 'w'), indent=0); T = max(1, q[-1]['t']) if q else 1
his = [s for s in q if not str(s.get('who', '')).startswith('the hero')]
print(f"{len(q) / T:.1f} sounds a second, not the hero's {len(his) / T:.2f}; most often {Counter(s['name'] for s in q).most_common(6)}; not the hero's {Counter(s['name'] for s in his).most_common(14)}")
P
grep "SCRIPT ERROR" -A1 "$RUN/log.txt" | sort | uniq -c | head -4; grep "SHOREFILM\|SHORE MET" "$RUN/log.txt" | cut -c1-300; echo "run kept in $RUN"
