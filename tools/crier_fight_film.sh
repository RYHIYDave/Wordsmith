#!/bin/bash
# The Crier's new fight, filmed: one run, the phone's whole picture, with sound (check_crier_fight.gd). Needs the project imported.
#   tools/crier_fight_film.sh <out.mp4> [game flags, e.g. --secs=30 --order=shout,shout --dents=2 --crierintro=1 --bossintros=1]
# Beside it: <out>_sounds.json, every sound of it, and <out>_music.m4a, its music alone. CRF=23 how small, or RATE=1100k so many bits a second in two passes;
OUT=$(realpath -m "$1"); shift; cd "$(dirname "$0")/.."; RUN=${RUN:-$(mktemp -d)}; rm -rf "$RUN/f"; mkdir -p "$RUN/f" "$(dirname "$OUT")"
timeout 2400 xvfb-run -a godot --path godot --rendering-driver opengl3 --fixed-fps 30 --write-movie "$RUN/s.avi" -- --only=crierfight --what=play --crieranew=1 --crierfight=1 --frames="$RUN/f" --sounds="$RUN/sounds.json" --musicto="$RUN/music.wav" --shots="$RUN" --phone=1266x585 --touch=1 "$@" > "$RUN/log.txt" 2>&1
A=$(ls "$RUN/f" | head -1 | tr -dc 0-9 | sed 's/^0*//'); FROM=$((A + ${SKIP:-4}))
IN=(-framerate 30 -start_number $FROM -i "$RUN/f/f_%05d.jpg" -ss "$(python3 -c "print($FROM/30)")" -i "$RUN/s.avi" -map 0:v -map 1:a -vf "crop=1266:584:0:0" -c:v libx264 -preset slow -pix_fmt yuv420p)
SND=(-c:a aac -b:a 128k -shortest -movflags +faststart)
if [ -n "$RATE" ]; then ( cd "$RUN" && ffmpeg -v error -y "${IN[@]}" -b:v $RATE -pass 1 -an -f null /dev/null && ffmpeg -v error -y "${IN[@]}" -b:v $RATE -pass 2 "${SND[@]}" "$OUT" )
else ffmpeg -v error -y "${IN[@]}" -crf ${CRF:-23} "${SND[@]}" "$OUT"; fi
ffprobe -v error -show_entries format=duration,size -of csv "$OUT"
python3 - "$RUN/sounds.json" $FROM "$(dirname "$OUT")/$(basename "$OUT" .mp4)_sounds.json" <<'P'
import json,sys
q=json.load(open(sys.argv[1])); f=int(sys.argv[2]); q=[{**{k:v for k,v in s.items() if k!='frame'},'t':round((s['frame']-f)/30,2)} for s in q if s['frame']>=f]
json.dump(q,open(sys.argv[3],'w'),indent=0); his=[s for s in q if s['who']=='the Crier']; T=max(1,q[-1]['t']) if q else 1
from collections import Counter
print(f"his {len(his)} in {T:.0f} s, {len(his)/T:.2f} a second; all {len(q)/T:.1f} a second; most often {Counter(s['name'] for s in q).most_common(6)}; his {Counter(s['name'] for s in his).most_common(12)}")
P
# (the music alone, of the same run, from the same picture on)
M0=$(sed -n 's/^CRMUSIC from \([0-9]*\),.*/\1/p' "$RUN/log.txt"); DB=$(sed -n 's/^CRMUSIC .*bus at \([-0-9.]*\) dB, the master.s \([-0-9.]*\).*/\1 \2/p' "$RUN/log.txt" | awk '{print $1+$2}')
ffmpeg -v error -y -ss "$(python3 -c "print(max(0,($FROM-$M0)/30))")" -i "$RUN/music.wav" -af "volume=${DB}dB" -c:a aac -b:a 128k "$(dirname "$OUT")/$(basename "$OUT" .mp4)_music.m4a"
grep "SCRIPT ERROR" -A1 "$RUN/log.txt" | sort | uniq -c | head -4; grep "CRF END\|CRF COST" "$RUN/log.txt" | cut -c1-600; echo "run kept in $RUN"
