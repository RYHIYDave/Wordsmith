#!/bin/bash
# The Crier's new fight, filmed: one run, the phone's whole picture, with sound (check_crier_fight.gd). Needs the project imported.
#   tools/crier_fight_film.sh <out.mp4> [game flags, e.g. --secs=30 --order=shout,shout --dents=2 --crierintro=1 --bossintros=1]
# Beside it: sounds.json, every sound of it. CRF=23 how small; TAIL seconds left off at the end.
OUT=$(realpath -m "$1"); shift; cd "$(dirname "$0")/.."; RUN=${RUN:-$(mktemp -d)}; rm -rf "$RUN/f"; mkdir -p "$RUN/f" "$(dirname "$OUT")"
timeout 2400 xvfb-run -a godot --path godot --rendering-driver opengl3 --fixed-fps 30 --write-movie "$RUN/s.avi" -- --only=crierfight --what=play --crieranew=1 --crierfight=1 --frames="$RUN/f" --sounds="$RUN/sounds.json" --shots="$RUN" --phone=1266x585 --touch=1 "$@" > "$RUN/log.txt" 2>&1
A=$(ls "$RUN/f" | head -1 | tr -dc 0-9 | sed 's/^0*//'); FROM=$((A + ${SKIP:-4}))
ffmpeg -v error -y -framerate 30 -start_number $FROM -i "$RUN/f/f_%05d.jpg" -ss "$(python3 -c "print($FROM/30)")" -i "$RUN/s.avi" -map 0:v -map 1:a -vf "crop=1266:584:0:0" -c:v libx264 -crf ${CRF:-23} -preset slow -pix_fmt yuv420p \
  -c:a aac -b:a 128k -shortest -movflags +faststart "$OUT" && ffprobe -v error -show_entries format=duration,size -of csv "$OUT"
python3 - "$RUN/sounds.json" $FROM "$(dirname "$OUT")/$(basename "$OUT" .mp4)_sounds.json" <<'P'
import json,sys
q=json.load(open(sys.argv[1])); f=int(sys.argv[2]); q=[{**{k:v for k,v in s.items() if k!='frame'},'t':round((s['frame']-f)/30,2)} for s in q if s['frame']>=f]
json.dump(q,open(sys.argv[3],'w'),indent=0); his=[s for s in q if s['who']=='the Crier']; T=max(1,q[-1]['t']) if q else 1
from collections import Counter
print(f"his {len(his)} in {T:.0f} s, {len(his)/T:.2f} a second; all {len(q)/T:.1f} a second; most often {Counter(s['name'] for s in q).most_common(6)}; his {Counter(s['name'] for s in his).most_common(12)}")
P
grep "SCRIPT ERROR" -A1 "$RUN/log.txt" | sort | uniq -c | head -4; grep "CRF END\|CRF COST" "$RUN/log.txt" | cut -c1-600; echo "run kept in $RUN"
