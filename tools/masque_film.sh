#!/bin/bash
# Floor 17 anew filmed as on the phone, one run with its sound, and cut where check_masque_anew.gd says (its FILM lines):
#   tools/masque_film.sh <out.mp4> [more flags]   (WS_ROOT: another copy of the game to film, with the bosses painted anew)
set -e
OUT=$(realpath -m "$1"); cd "${WS_ROOT:-$(dirname "$0")/..}"; RUN=$(mktemp -d)
timeout 1500 xvfb-run -a godot --path godot --rendering-driver opengl3 --fixed-fps 30 --write-movie "$RUN/f.avi" -- --only=masqueanew --part=film \
  --placesanew=17 --bossintros=1 --princeintro=1 "${@:2}" --shots="$RUN" --phone=1266x585 --touch=1 > "$RUN/log" 2>&1 || true
grep -E "^FILM|MASQUE FILM|SCRIPT ERROR" "$RUN/log"
python3 - "$RUN" "$OUT" <<'P'
# (the pictures are the check's own, at the phone's size; the sound is the movie's, a frame's worth to each picture)
import glob, os, re, subprocess, sys
run, out = sys.argv[1:]
N = [int(re.search(r'f(\d+)', os.path.basename(f)).group(1)) for f in sorted(glob.glob(run + '/f0*.jpg'))]
S, a = [], 0
for i in range(1, len(N) + 1):
    if i == len(N) or N[i] - N[i - 1] > 3:
        S.append((N[a] / 30, (N[i - 1] + 1) / 30)); a = i
open(run + '/list', 'w').write(''.join(f"file '{run}/f{n:06d}.jpg'\nduration {1 / 30:.6f}\n" for n in N))
f = ''.join(f'[1:a]atrim={x}:{y},asetpts=PTS-STARTPTS[a{i}];' for i, (x, y) in enumerate(S)) + ''.join(f'[a{i}]' for i in range(len(S))) + f'concat=n={len(S)}:v=0:a=1[a];[0:v]crop=1266:584:0:0,fps=30[v]'
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', run + '/list', '-i', run + '/f.avi', '-filter_complex', f, '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-crf', '22', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', '-shortest', out], check=True)
print('film', round(len(N) / 30, 1), 's in', len(S), 'pieces')
P
rm -rf "$RUN"
