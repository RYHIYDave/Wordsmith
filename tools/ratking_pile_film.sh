#!/bin/bash
# The Rat King's new fight, filmed: one run, the phone's whole picture, with sound (check_ratking_fight.gd). Needs the project imported.
#   tools/ratking_pile_film.sh <out.mp4> [game flags, e.g. --secs=30 --order=walk,string,tower --quick=2 --ratkingintro=1 --bossintros=1]
# Beside it: <out>_sounds.json, every sound of it, and <out>_music.m4a, its music alone. CRF=23 how small, or RATE=1100k: so many bits a second in two passes.
OUT=$(realpath -m "$1"); shift; cd "$(dirname "$0")/.."; RUN=${RUN:-$(mktemp -d)}; rm -rf "$RUN/f"; mkdir -p "$RUN/f" "$(dirname "$OUT")"
timeout 1500 xvfb-run -a godot --path godot --rendering-driver opengl3 --fixed-fps 30 --write-movie "$RUN/s.avi" -- --only=ratkingfight --what=play --placesanew=12 --ratkingfight=1 --frames="$RUN/f" --sounds="$RUN/sounds.json" --musicto="$RUN/music.wav" --shots="$RUN" --phone=1266x585 --touch=1 "$@" </dev/null > "$RUN/log.txt" 2>&1
A=$(ls "$RUN/f" | head -1 | tr -dc 0-9 | sed 's/^0*//'); FROM=$((A + ${SKIP:-4}))
IN=(-framerate 30 -start_number $FROM -i "$RUN/f/f_%05d.jpg" -ss "$(python3 -c "print($FROM/30)")" -i "$RUN/s.avi" -map 0:v -map 1:a -vf "crop=1266:584:0:0" -c:v libx264 -preset slow -pix_fmt yuv420p)
SND=(-c:a aac -b:a 128k -shortest -movflags +faststart)
if [ -n "$RATE" ]; then ( cd "$RUN" && ffmpeg -v error -y "${IN[@]}" -b:v $RATE -pass 1 -an -f null /dev/null </dev/null && ffmpeg -v error -y "${IN[@]}" -b:v $RATE -pass 2 "${SND[@]}" "$OUT" </dev/null )
else ffmpeg -v error -y "${IN[@]}" -crf ${CRF:-23} "${SND[@]}" "$OUT" </dev/null; fi
ffprobe -v error -show_entries format=duration,size -of csv "$OUT"
python3 - "$RUN/sounds.json" $FROM "${OUT%.mp4}_sounds.json" <<'P'
import json,sys
from collections import Counter
q=json.load(open(sys.argv[1])); f=int(sys.argv[2]); q=[{**{k:v for k,v in s.items() if k!='frame'},'t':round((s['frame']-f)/30,2)} for s in q if s['frame']>=f]
json.dump(q,open(sys.argv[3],'w'),indent=0); his=[s for s in q if s['who']=='his']; T=max(1,q[-1]['t']) if q else 1
print(f"his {len(his)} in {T:.0f} s, {len(his)/T:.2f} a second; all {len(q)/T:.1f} a second; most often {Counter(s['name'] for s in q).most_common(8)}; his {Counter(s['name'] for s in his).most_common(12)}")
P
M0=$(sed -n 's/^RKMUSIC from \([0-9]*\),.*/\1/p' "$RUN/log.txt"); DB=$(sed -n 's/^RKMUSIC .*master.s \([-0-9.]*\) dB.*/\1/p' "$RUN/log.txt")
ffmpeg -v error -y -ss "$(python3 -c "print(max(0,($FROM-$M0)/30))")" -i "$RUN/music.wav" -af "volume=${DB}dB" -c:a aac -b:a 128k "${OUT%.mp4}_music.m4a" </dev/null
grep "SCRIPT ERROR" -A1 "$RUN/log.txt" | sort | uniq -c | head -4; grep "RKF" "$RUN/log.txt" | cut -c1-500; echo "run kept in $RUN"
