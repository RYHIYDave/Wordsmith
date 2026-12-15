#!/usr/bin/env python3
"""THE ENDLESS SPLASH'S SOUND AND THE QUARRY FOREMAN'S SLAB SHAKE (the launch audit's "Endless mode opens in silence"), made from the
game's own sound files only (godot/assets/sound), no service: decoded, laid on the moments, mixed, brought to a loudness, written as
the game's recorded sounds are (mp3, 48 kHz, mono, 128 kbps).
  endless_splash_1.mp3  the splash's 3.2 s (godot/assets/endless/splash.json): each of the shaft's 13 storeys waking down it, at its
                        `wake` time, a `shock_ground` thud as loud as the screen's kick for it (`near`) and a little deeper each
                        storey down; the far fire taking (`moment.far`) a soft `portal` breath; ENDLESS landing (`moment.land`) a
                        `slam` and an `explode` together, the heaviest; THE WAY GOES ON (`moment.way`) the `ring_power` chime; HARDCORE
                        striking (`moment.hard`) a light `hit`. Brought to the level of a boss's roar, not over it.
  slab_quake_1/2.mp3    the ground shaking under the Foreman's slab (act1/foreman.gd "prise": from 0.3 s, the slab lands at 0.8 s): the
                        cave-in's own rumble (`f1_stone`, each take), its first 0.75 s: its low part (under 500 Hz) and, under it, its
                        grit (500 Hz to 2 kHz) so that a phone's speaker carries it; faded in over 30 ms and out over the last 250
                        ms, a rumble for the shake and gone as the slab lands.
usage: python3 tools/endless_splash_sounds.py   (from the repository's root)"""
import subprocess, json, re, numpy as np
R = 48000
S = 'godot/assets/sound/'
def dec(f, af=None):
    return np.frombuffer(subprocess.check_output(['ffmpeg', '-v', 'error', '-i', S + f] + (['-af', af] if af else []) +
                         ['-f', 'f32le', '-ac', '1', '-ar', str(R), '-']), dtype=np.float32).astype(np.float64)
def lufs(x):
    r = subprocess.run(['ffmpeg', '-nostats', '-f', 'f64le', '-ar', str(R), '-ac', '1', '-i', '-', '-af', 'ebur128', '-f', 'null', '-'],
                       input=x.tobytes(), capture_output=True).stderr.decode()
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r)[-1])
def lufs_file(f):
    r = subprocess.run(['ffmpeg', '-nostats', '-i', f, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r)[-1])
def lay(out, x, t, g=1.0):
    i = int(t * R); n = min(len(x), len(out) - i)
    out[i:i + n] += x[:n] * g
def write(x, name):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f64le', '-ar', str(R), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '128k',
                    S + name], input=x.tobytes(), check=True)
g = lambda db: 10 ** (db / 20)
# THE SPLASH
D = json.load(open('godot/assets/endless/splash.json'))
M = D['moment']
out = np.zeros(int(3.2 * R))
for j, (t, near) in enumerate(zip(D['wake'], D['near'])):
    deeper = 1.0 - 0.025 * j       # a little deeper each storey down
    thud = dec('shock_ground_%d.mp3' % (j % 3 + 1), f'asetrate={int(R * deeper)},aresample={R}')
    lay(out, thud, t, 0.35 + 0.65 * float(near) ** 0.5)
lay(out, dec('portal_1.mp3'), M['far'], g(-10))
lay(out, dec('slam_1.mp3'), M['land'], 1.0)
lay(out, dec('explode_2.mp3'), M['land'], g(-3))
lay(out, dec('ring_power_1.mp3'), M['way'], g(-4))
lay(out, dec('hit_1.mp3'), M['hard'], g(-8))
fade = int(0.25 * R); out[-fade:] *= np.linspace(1, 0, fade)
roar = max(lufs_file(S + 'boss_roar_1.mp3'), lufs_file(S + 'boss_roar_2.mp3'))
target = roar - 1.0                # at a boss's roar, not over it
out *= g(target - lufs(out))
pk = np.abs(out).max()
if pk > g(-1.0): out *= g(-1.0) / pk   # never over -1 dBFS (a plain gain down: no limiter)
write(out, 'endless_splash_1.mp3')
# THE SLAB'S SHAKE: its low rumble, and the same rumble's grit (500 Hz to 2 kHz) under it, so that a phone's speaker (little under
# about 300 Hz) carries it: the grit set so that the whole, heard through a 300 Hz high-pass, sits PHONE_UNDER LU under the slab's
# slam heard the same way; the whole kept SLAM_UNDER LU under the slam as headphones hear it
PHONE = 'highpass=f=300:poles=2,highpass=f=300:poles=2'
PHONE_UNDER, SLAM_UNDER = 6.0, 3.0
def lufs_ph(x):
    r = subprocess.run(['ffmpeg', '-nostats', '-f', 'f64le', '-ar', str(R), '-ac', '1', '-i', '-', '-af', PHONE + ',ebur128', '-f', 'null', '-'],
                       input=x.tobytes(), capture_output=True).stderr.decode()
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r)[-1])
slam_x = dec('slam_1.mp3')
slam, slam_ph = lufs(slam_x), lufs_ph(slam_x)
for k in (1, 2):
    n = int(0.75 * R)
    low = dec('f1_stone_%d.mp3' % k, 'lowpass=f=500:poles=2,lowpass=f=500:poles=2')[:n]
    grit = dec('f1_stone_%d.mp3' % k, 'highpass=f=500:poles=2,lowpass=f=2000:poles=2')[:n]
    env = np.ones(n); a = int(0.03 * R); b = int(0.25 * R)
    env[:a] = np.linspace(0, 1, a); env[-b:] = np.linspace(1, 0, b)
    low *= env; grit *= env
    low *= g((slam - 4.0) - lufs(low))            # the low rumble as before: 4 LU under the slam
    grit *= g((slam_ph - PHONE_UNDER) - lufs_ph(grit))
    x = low + grit
    over = lufs(x) - (slam - SLAM_UNDER)
    if over > 0: x *= g(-over)                    # still clearly under the slam on headphones
    pk = np.abs(x).max()
    if pk > g(-1.0): x *= g(-1.0) / pk
    print(f"slab_quake_{k}: through the phone filter {lufs_ph(low):.1f} LUFS before (the low rumble alone), {lufs_ph(x):.1f} after; the slam {slam_ph:.1f}")
    write(x, 'slab_quake_%d.mp3' % k)
for f in ['endless_splash_1.mp3', 'slab_quake_1.mp3', 'slab_quake_2.mp3', 'boss_roar_1.mp3', 'boss_roar_2.mp3', 'slam_1.mp3']:
    x = dec(f)
    print(f"{f}: {len(x)/R:.2f} s, {lufs_file(S + f):.1f} LUFS, peak {20*np.log10(np.abs(x).max()):.1f} dB")
