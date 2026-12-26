#!/bin/bash
# The portal filmed as on the phone, one run with its sound (godot/scripts/check_portal_film.gd):   tools/portal_film.sh <out.mp4>
# KEEP=<dir>: the run's own pictures, sound and log stay there; where a run lies there already it is only cut again. Made as loud as the owner's films are (-17 LUFS), its loudest dot under -1.5 dB.
set -e
OUT=$(realpath -m "$1"); cd "$(dirname "$0")/.."; RUN=${KEEP:-$(mktemp -d)}; mkdir -p "$RUN"
[ -f "$RUN/f.avi" ] || timeout 900 xvfb-run -a godot --path godot --rendering-driver opengl3 --fixed-fps 30 --write-movie "$RUN/f.avi" -- --only=portal --part=film --portal=1 \
  --townanew=1 $EXTRA --shots="$RUN" --phone=1266x585 --touch=1 > "$RUN/log" 2>&1 || true
grep -E "^FILM|PORTAL FILM|SCRIPT ERROR|PORTAL MOMENT" "$RUN/log"
python3 - "$RUN" "$OUT" <<'P'
import glob, json, os, re, subprocess, sys
run, out = sys.argv[1:]
N = [int(re.search(r'f(\d+)', os.path.basename(f)).group(1)) for f in sorted(glob.glob(run + '/f0*.jpg'))]
assert N[-1] - N[0] + 1 == len(N), 'a picture is missing'
open(run + '/list', 'w').write(''.join(f"file '{run}/f{n:06d}.jpg'\nduration {1 / 30:.6f}\n" for n in N))
cut = f'atrim={N[0] / 30}:{(N[-1] + 1) / 30},asetpts=PTS-STARTPTS'
def loudness(chain, *of):
    said = subprocess.run(['ffmpeg', '-hide_banner', *of, '-af', f'{chain}loudnorm=print_format=json', '-vn', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return json.loads(said[said.rindex('{'):])
# (one gain for all of it, so that what is quiet beside what is loud stays so; only a peak over -1.5 dB is held)
was = float(loudness(cut + ',', '-i', run + '/f.avi')['input_i']); gain = -17.0 - was
for again in range(2):
    keep = f'volume={gain}dB,alimiter=limit=0.80:level=disabled:attack=2:release=60'
    gain += -17.0 - float(loudness(f'{cut},{keep},', '-i', run + '/f.avi')['input_i'])
loud = f'volume={gain}dB,alimiter=limit=0.80:level=disabled:attack=2:release=60,afade=t=out:st={len(N) / 30 - 0.6}:d=0.6'
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', run + '/list', '-i', run + '/f.avi', '-filter_complex', f'[1:a]{cut},{loud},aresample=48000[a];[0:v]crop=1266:584:0:0,fps=30[v]', '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-crf', '23', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', '-shortest', out], check=True)
m = loudness('', '-i', out); print('film', round(len(N) / 30, 1), 's,', round(os.path.getsize(out) / 1e6, 1), 'MB,', m['input_i'], 'LUFS, its peak', m['input_tp'], 'dB (as the game gave it', was, 'LUFS)')
P
[ -n "$KEEP" ] || rm -rf "$RUN"
