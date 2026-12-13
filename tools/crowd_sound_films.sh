#!/usr/bin/env bash
# CROWDED FIGHTS' SOUND, FILMED (godot/scripts/check_crowd_sound.gd, --only=crowdsound): one part played under Godot's movie writer
# with the game's own mix, its sound kept and measured each second (RMS, peak, samples at full scale).
#   tools/crowd_sound_films.sh <work dir, absolute> <name> <place> <part: mix|quiet> <secs> [more game args, e.g. --sfx_pitch_spread=1]
set -uo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
W="$1/$2"; mkdir -p "$W/data" "$W/shots"
XDG_DATA_HOME="$W/data" timeout 3000 xvfb-run -a -s "-screen 0 1280x720x24" godot --path "$ROOT/godot" --rendering-driver opengl3 \
  --resolution 1266x585 --fixed-fps 30 --write-movie "$W/film.avi" -- --only=crowdsound --part="$4" --secs="$5" --place="$3" \
  --shots="$W/shots" --phone=1266x585 --touch=1 "${@:6}" > "$W/log.txt" 2>&1
grep -E "^CROWD" "$W/log.txt" > "$W/lines.txt"
ffmpeg -v error -y -i "$W/film.avi" -vn -ac 2 -ar 48000 "$W/sound.wav"
python3 - "$W/sound.wav" > "$W/levels.txt" <<'EOF'
import sys, subprocess, numpy as np
raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-f', 'f32le', '-ac', '2', '-ar', '48000', '-'])
x = np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).astype(np.float64)
R = 48000
db = lambda v: 20 * np.log10(max(float(v), 1e-9))
print(f"length {len(x)/R:.1f} s, whole RMS {db(np.sqrt((x**2).mean())):.1f} dBFS, peak {db(np.abs(x).max()):.2f} dBFS, samples at/over full scale {(np.abs(x) >= 0.999).sum()}")
for s in range(0, len(x) // R):
    seg = x[s*R:(s+1)*R]
    print(f"t={s:3d}s RMS {db(np.sqrt((seg**2).mean())):6.1f} peak {db(np.abs(seg).max()):6.2f} clipped {(np.abs(seg) >= 0.999).sum()}")
EOF
