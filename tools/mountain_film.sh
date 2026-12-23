#!/usr/bin/env bash
# THE MOUNTAIN'S SMALL ONES, THE FILM: check_small_anew.gd --part=film, each on its own floor, three at a time, joined:
#   tools/mountain_film.sh <out.mp4> <work folder> [who ...]        (only those are filmed again; CUT_ONLY=1: only cut)
# Asleep, waking, running, striking, thrown: at twice the phone's size; his fight with them and their deaths as the phone shows it. The game's own sound, no captions.
set -euo pipefail
out=$1; w=$(realpath -m "$2"); shift 2; all="rubbling vulture devil wolf leech"; who=${*:-$all}
one() { mkdir -p "$w/$1"; rm -f "$w/$1"/*; XDG_DATA_HOME="$w/data_$1" timeout 600 xvfb-run -a godot --path godot --rendering-driver opengl3 --fixed-fps 30 --write-movie "$w/$1/s.avi" -- --only=smallanew --part=film --who=$1 --shots="$w/$1" --phone=1266x585 --touch=1 > "$w/$1/log.txt" 2>&1; }
[ -n "${CUT_ONLY:-}" ] || { for s in $who; do one $s & while [ "$(jobs -rp | wc -l)" -ge 3 ]; do sleep 1; done; done; wait; }
python3 - "$w" "$out" $all <<'P'
import re, subprocess, sys, os
w, out, *all_ = sys.argv[1:]
J, P = [], []
for d in all_:
    M = [(m[1], int(m[2])) for m in re.finditer(r'^FILM (\w+) (\d+)', open(f'{w}/{d}/log.txt').read(), re.M)]
    have = sorted(int(f[1:7]) for f in os.listdir(f'{w}/{d}') if f.endswith('.jpg'))
    for (k, a), (_, b) in zip(M, M[1:]):
        n = [x for x in have if a < x <= b]
        z = 'crop=634:292:316:146,scale=1268:584:flags=neighbor,crop=1266:584' if k == 'near' else 'null'
        p = f'{w}/{d}_{k}.mp4'; P.append(p)
        J.append(subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-framerate', '30', '-start_number', str(n[0]), '-i', f'{w}/{d}/f%06d.jpg', '-ss', str(n[0] / 30), '-i', f'{w}/{d}/s.avi', '-map', '0:v', '-map', '1:a', '-frames:v', str(len(n)), '-shortest', '-vf', f'crop=1266:584:0:0,{z}', '-c:v', 'libx264', '-crf', '21', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-ar', '48000', '-b:a', '128k', p]))
for j in J: assert j.wait() == 0
open(w + '/list.txt', 'w').write(''.join(f"file '{p}'\n" for p in P))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', w + '/list.txt', '-c', 'copy', '-movflags', '+faststart', out], check=True)
P
ffprobe -v error -show_entries stream=codec_type,width,height,nb_frames,duration -of csv=p=0 "$out"
