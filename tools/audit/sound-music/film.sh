#!/usr/bin/env bash
# Audit: a crowded fight filmed by Godot's movie writer with the game's own mix (check_audit_sound.gd part "mix"), then its sound
# measured: its loudness each second, its peak, samples at full scale (clipping), and its music and effects as the game mixed them.
#   tools/audit/sound-music/mix_film.sh <work dir, absolute> <name> <place> <part: mix|joins|first> [more game args...]
set -uo pipefail
ROOT="$(cd "$(dirname "$0")/../../.." && pwd)"
W="$1/$2"; mkdir -p "$W/data" "$W/shots"
XDG_DATA_HOME="$W/data" timeout ${AUDIT_TIMEOUT:-5400} xvfb-run -a -s "-screen 0 1280x720x24" godot --path "$ROOT/godot" --rendering-driver opengl3 \
  --resolution 1266x585 --fixed-fps 30 --write-movie "$W/film.avi" -- --only=auditsound --part="$4" --place="$3" \
  --shots="$W/shots" --phone=1266x585 --touch=${AUDIT_TOUCH:-1} "${@:5}" > "$W/log.txt" 2>&1
grep -E "^AUDIT(SND|JOIN|START|FIRST)" "$W/log.txt" > "$W/audit.txt"
ffmpeg -v error -y -i "$W/film.avi" -vn -ac 2 -ar 48000 "$W/sound.wav"
python3 - "$W/sound.wav" > "$W/sound_measure.txt" <<'EOF'
import sys, subprocess, numpy as np
raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-f', 'f32le', '-ac', '2', '-ar', '48000', '-'])
x = np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).astype(np.float64)
R = 48000
db = lambda v: 20 * np.log10(max(float(v), 1e-9))
print(f"length {len(x)/R:.1f} s, whole RMS {db(np.sqrt((x**2).mean())):.1f} dBFS, peak {db(np.abs(x).max()):.1f} dBFS, samples at/over full scale {(np.abs(x) >= 0.999).sum()}")
for s in range(0, len(x) // R):
    seg = x[s*R:(s+1)*R]
    print(f"t={s:3d}s RMS {db(np.sqrt((seg**2).mean())):6.1f} peak {db(np.abs(seg).max()):6.1f} clipped {(np.abs(seg) >= 0.999).sum()}")
EOF
