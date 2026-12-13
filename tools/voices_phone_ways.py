#!/usr/bin/env python3
"""THE VOICES ON A PHONE'S SPEAKER, THREE WAYS, FOR HIS EAR (docs/mockups/voices/phone_speaker_ways.mp3; nothing in the game changed).
Ten seconds of floor 1's fight music (at the game's 0.6) with two Warrior lines and one armourer line over it (the game's own files,
as levelled on fix/voices, played at their 0 dB): A as levelled; B the music dipped 6 dB under each line (falls in 0.05 s, rises
over 0.4 s), the voices untouched; C the deep voices levelled by what a phone plays (their loudness above 300 Hz brought to the
Ranger's, -22.6 LUFS), the music untouched; their lows under 250 Hz (which a phone does not play) cut first, then the gain, then
a limiter at -1 dB: the gain alone puts their peaks 6 to 7 dB past full scale, and cutting the lows does not bring them down. Each first through the phone-speaker filter (a 300 Hz high-pass, 4 poles, as measured
in the sound audit), then as headphones give them; a tone marks each part (1, 2 or 3 beeps; a low tone before the headphone half).
usage: python3 tools/voices_phone_ways.py  (from the repository's root)"""
import subprocess, re, numpy as np, glob, os
R = 48000
V = 'godot/assets/voices/'
def dec(f, af=None):
    cmd = ['ffmpeg', '-v', 'error', '-i', f] + (['-af', af] if af else []) + ['-f', 'f32le', '-ac', '1', '-ar', str(R), '-']
    return np.frombuffer(subprocess.check_output(cmd), dtype=np.float32).astype(np.float64)
def lufs(x, af=None):
    a = ((af + ',') if af else '') + 'ebur128'
    r = subprocess.run(['ffmpeg', '-nostats', '-f', 'f64le', '-ar', str(R), '-ac', '1', '-i', '-', '-af', a, '-f', 'null', '-'],
                       input=x.astype(np.float64).tobytes(), capture_output=True).stderr.decode()
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r)[-1])
PHONE = 'highpass=f=300:poles=2,highpass=f=300:poles=2'
def phone(x):
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f64le', '-ar', str(R), '-ac', '1', '-i', '-', '-af', PHONE,
                         '-f', 'f64le', '-'], input=x.astype(np.float64).tobytes(), capture_output=True).stdout, dtype=np.float64)
g = lambda db: 10 ** (db / 20)
## (C only: a limiter on the raised line, its ceiling -1 dB, as a plain gain would clip: the game would need the same on these files)
def limit(x):
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f64le', '-ar', str(R), '-ac', '1', '-i', '-', '-af',
                         'alimiter=limit=0.891:attack=1:release=50:level=disabled', '-f', 'f64le', '-'], input=x.astype(np.float64).tobytes(),
                         capture_output=True).stdout, dtype=np.float64)[:len(x)]
music = dec('godot/assets/music/music_f1_fight_long.ogg')[int(4.0 * R):int(14.0 * R)] * g(-4.44)
lines = [(1.2, 'hero/warrior_15.ogg', 'warrior'), (4.2, 'town/armourer_2.ogg', 'armourer'), (7.0, 'hero/warrior_16.ogg', 'warrior')]
# C: each speaker's gain so that his lines above 300 Hz are as loud as the Ranger's (all of a speaker's files, as levelled)
CUT = 'highpass=f=250:poles=2,highpass=f=250:poles=2'
def speaker(s, cut=False):
    fs = sorted(glob.glob(V + ('town/' if s in ('armourer', 'mystic', 'wordsmith', 'stranger') else 'hero/') + s + '_*.ogg'))
    xs = [dec(f, CUT if cut else None) for f in fs]
    return np.concatenate([np.concatenate([x, np.zeros(int(0.4 * R))]) for x in xs]), max(np.abs(x).max() for x in xs)
ref, _ = speaker('ranger')
ref_ph = lufs(ref, PHONE)
cgain, cpeak = {}, {}
plain = {}
for s in ('warrior', 'armourer'):
    y, pk = speaker(s)
    plain[s] = (ref_ph - lufs(y, PHONE), 20 * np.log10(pk) + ref_ph - lufs(y, PHONE))
    y, pk = speaker(s, True)
    cgain[s] = ref_ph - lufs(y, PHONE)
    cpeak[s] = 20 * np.log10(pk) + cgain[s]
def mix(way):
    m = music.copy(); vo = np.zeros_like(m); duck = np.ones_like(m)
    for t, f, s in lines:
        x = limit(dec(V + f, CUT) * g(cgain[s])) if way == 'C' else dec(V + f)
        i = int(t * R); vo[i:i + len(x)] += x[:len(vo) - i]
        if way == 'B':
            a, b = i - int(0.05 * R), i + len(x)
            for k in range(max(0, a - 1), min(len(duck), b + int(0.4 * R))):
                if k < i: v = 1 - (1 - g(-6)) * (k - a) / (0.05 * R)
                elif k < b: v = g(-6)
                else: v = g(-6) + (1 - g(-6)) * (k - b) / (0.4 * R)
                duck[k] = min(duck[k], v)
    return m * duck, vo
def beeps(n, f=880.0):
    t = np.arange(int(0.12 * R)) / R; b = 0.25 * np.sin(2 * np.pi * f * t) * np.hanning(len(t))
    gap = np.zeros(int(0.1 * R))
    return np.concatenate([np.zeros(int(0.3 * R))] + [np.concatenate([b, gap]) for _ in range(n)] + [np.zeros(int(0.4 * R))])
out, notes = [], []
for half, filt in (('phone speaker (300 Hz high-pass)', True), ('headphones (unfiltered)', False)):
    out.append(beeps(1, 330.0) if not filt else np.zeros(1))
    for n, way in enumerate('ABC', 1):
        m, vo = mix(way)
        if filt: m, vo = phone(m), phone(vo)
        part = m + vo
        out.append(beeps(n)); out.append(part)
        # each line's loudness against the music's while it is said (the music under it, as mixed in that part)
        rows = []
        for t, f, s in lines:
            n_ = len(dec(V + f)); i = int(t * R)
            rows.append(f"{s} {lufs(vo[i:i + n_]):.1f} over music {lufs(m[i:i + n_]):.1f} ({lufs(vo[i:i + n_]) - lufs(m[i:i + n_]):+.1f} dB)")
        notes.append(f"{half}, {way}: peak {20*np.log10(np.abs(part).max()):.1f} dB; " + '; '.join(rows))
y = np.concatenate(out)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f64le', '-ar', str(R), '-ac', '1', '-i', '-', '-b:a', '128k',
                'docs/mockups/voices/phone_speaker_ways.mp3'], input=y.tobytes(), check=True)
with open('docs/mockups/voices/phone_speaker_ways.txt', 'w') as w:
    w.write(__doc__.split('usage:')[0] + '\n')
    w.write("C with a plain gain alone: " + ', '.join(f"{s} {plain[s][0]:+.1f} dB, his loudest file's peak {plain[s][1]:+.1f} dB (clips)" for s in plain) + '\n')
    w.write(f"C as made here, the lows under 250 Hz cut, then a gain (each speaker to the Ranger's {ref_ph:.1f} LUFS above 300 Hz): " + ', '.join(f"{s} {cgain[s]:+.1f} dB (his loudest file's peak would be {cpeak[s]:+.1f} dB)" for s in cgain) + '\n\n')
    for l in notes: w.write(l + '\n')
    w.write(f"\n{len(y)/R:.1f} s in all.\n")
print(open('docs/mockups/voices/phone_speaker_ways.txt').read())
