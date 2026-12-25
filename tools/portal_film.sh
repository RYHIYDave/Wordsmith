#!/bin/bash
# The portal filmed as on the phone, one run with its sound (godot/scripts/check_portal_film.gd):   tools/portal_film.sh <out.mp4>
# KEEP=<dir>: the run's own pictures, sound and log stay there. Made as loud as the owner's films are (-17 LUFS), its loudest dot under -1.5 dB.
set -e
OUT=$(realpath -m "$1"); cd "$(dirname "$0")/.."; RUN=${KEEP:-$(mktemp -d)}; mkdir -p "$RUN"
timeout 900 xvfb-run -a godot --path godot --rendering-driver opengl3 --fixed-fps 30 --write-movie "$RUN/f.avi" -- --only=portal --part=film --portal=1 \
  --townanew=1 $EXTRA --shots="$RUN" --phone=1266x585 --touch=1 > "$RUN/log" 2>&1 || true
grep -E "^FILM|PORTAL FILM|SCRIPT ERROR|PORTAL MOMENT" "$RUN/log"
python3 - "$RUN" "$OUT" <<'P'
import glob, json, os, re, subprocess, sys
run, out = sys.argv[1:]
N = [int(re.search(r'f(\d+)', os.path.basename(f)).group(1)) for f in sorted(glob.glob(run + '/f0*.jpg'))]
assert N[-1] - N[0] + 1 == len(N), 'a picture is missing'
open(run + '/list', 'w').write(''.join(f"file '{run}/f{n:06d}.jpg'\nduration {1 / 30:.6f}\n" for n in N))
cut = f'atrim={N[0] / 30}:{(N[-1] + 1) / 30},asetpts=PTS-STARTPTS'; aim = 'loudnorm=I=-17:TP=-1.5:LRA=11'
said = subprocess.run(['ffmpeg', '-hide_banner', '-i', run + '/f.avi', '-af', f'{cut},{aim}:print_format=json', '-vn', '-f', 'null', '-'], capture_output=True, text=True).stderr
m = json.loads(said[said.rindex('{'):])
loud = f"{aim}:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true,afade=t=out:st={len(N) / 30 - 0.6}:d=0.6"
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', run + '/list', '-i', run + '/f.avi', '-filter_complex', f'[1:a]{cut},{loud},aresample=48000[a];[0:v]crop=1266:584:0:0,fps=30[v]', '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-crf', '21', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', '-shortest', out], check=True)
print('film', round(len(N) / 30, 1), 's,', round(os.path.getsize(out) / 1e6, 1), 'MB; its sound was', m['input_i'], 'LUFS')
P
[ -n "$KEEP" ] || rm -rf "$RUN"
