#!/usr/bin/env python3
"""Audit: every music track in music.json: its length against the table, where Godot loops it (the file's end back to
loopStart, or to 0), the jump in the waveform at that seam (the last sample before against the first after, and the
largest sample-to-sample step anywhere in the song for comparison), the level 0.25 s either side of the seam, silence at
the head, loudness (whole-song RMS, peak), and for each floor the fight against the walk (whole-song RMS and the fight's
first 3 s from its fight-in point, as heard when it cuts in at full)."""
import json, subprocess, numpy as np, os, sys
G = os.path.join(os.path.dirname(__file__), '../../../godot/assets/music/')
T = json.load(open(G + 'music.json'))
def dec(f):
    raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', G + f, '-f', 'f32le', '-ac', '2', '-ar', '48000', '-'])
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).astype(np.float64)
def db(x): return 20 * np.log10(max(float(x), 1e-9))
def rms(x): return np.sqrt(np.mean(x ** 2)) if len(x) else 0
R = 48000
rows = []
tracks = [(p, k, t) for p, P in T['places'].items() for k, t in P.items()]
tracks.append(('title', 'title', {'file': T['title']['file'], 'loop': T['title']['loopEnd'], 'loopStart': T['title']['loopStart']}))
print('\t'.join(['place', 'part', 'file', 'secs', 'table_loop', 'loopStart', 'mean_db', 'peak_db', 'head_silence_s', 'seam_jump', 'max_step_in_song', 'seam_jump_x_typical', 'lvl_before_db', 'lvl_after_db', 'fightIn', 'first3s_db']))
cache = {}
for place, part, t in tracks:
    f = t['file']
    x = cache.get(f)
    if x is None: x = cache[f] = dec(f)
    n = len(x); secs = n / R
    ls = float(t.get('loopStart', 0.0)); i0 = int(round(ls * R))
    a = x[n - 1]; b = x[i0]
    jump = float(np.abs(a - b).max())
    steps = np.abs(np.diff(x, axis=0)).max(axis=1)
    typical = float(np.percentile(steps, 99.9))
    w = int(0.25 * R)
    before, after = db(rms(x[n - w:])), db(rms(x[i0:i0 + w]))
    m = np.abs(x).max(axis=1)
    head = np.argmax(m > 10 ** (-50 / 20)) / R
    fi = t.get('fightIn', '')
    f3 = db(rms(x[int(float(fi) * R):int(float(fi) * R) + 3 * R])) if fi != '' else ''
    print('\t'.join(str(v) for v in [place, part, f, '%.3f' % secs, t['loop'], ls, '%.1f' % db(rms(x)), '%.1f' % db(m.max()), '%.3f' % head,
        '%.4f' % jump, '%.4f' % float(steps.max()), '%.1f' % (jump / max(typical, 1e-9)), '%.1f' % before, '%.1f' % after, fi, f3 if f3 == '' else '%.1f' % f3]))
    sys.stdout.flush()
