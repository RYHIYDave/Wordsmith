#!/usr/bin/env python3
"""THE CULTISTS' FIRE AND THE SCORPION'S VENOM, HOW THEY SOUND, made by sums alone: python3 tools/cult_burst_sounds.py  -> godot/assets/sound/:
 cult_ground_1, _2  a low grumble under the stones that swells for a second: rock grinding on rock, and the hiss that finds the joints
 cult_burst_1, _2   a short deep thump, the ground's own stones thrown and coming down
 venom_lands_1, _2  a wet slap and a short fizz"""
import os, subprocess, sys
import numpy as np
SR = 44100
out = sys.argv[1] if len(sys.argv) > 1 else 'godot/assets/sound'
def band(x, lo, hi):
    f = np.fft.rfft(x); q = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(f / (1 + (lo / np.maximum(q, 1)) ** 6) / (1 + (q / hi) ** 6), len(x))
def slow(r, n, hz):
    k = max(2, int(n / SR * hz) + 2); return np.interp(np.arange(n), np.linspace(0, n, k), r.random(k))
def norm(x, peak): return x / np.abs(x).max() * peak
def stone(r, n, hz, dec):
    t = np.arange(n) / SR; o = np.zeros(n)
    for k in (1, 1.63, 2.41, 3.2): o += np.sin(2 * np.pi * hz * k * (1 + 0.04 * r.random()) * t + 6 * r.random()) * np.exp(-t * dec * k) / k
    return o + band(r.standard_normal(n), hz, hz * 5) * np.exp(-t * dec * 2.6) * 1.4
def ground(seed):
    r = np.random.default_rng(seed); n = int(1.06 * SR); t = np.arange(n) / SR; up = (t / 1.0).clip(0, 1) ** 1.5
    low = band(r.standard_normal(n), 60, 210) * (0.35 + slow(r, n, 13)) * 3.2
    grind = band(r.standard_normal(n), 220, 640) * (slow(r, n, 27) ** 3) * 2.3
    x = (low + grind) * up
    for i in range(9):
        at = int((0.3 + 0.7 * (i / 9) ** 0.7 + 0.03 * r.random()) * SR * 0.98); m = min(n - at, int(0.11 * SR)); x[at:at + m] += stone(r, m, 170 + 190 * r.random(), 38) * (0.12 + 0.35 * i / 9)
    x += band(r.standard_normal(n), 1500, 3400) * up ** 2 * 0.1
    return norm(np.tanh(x * 1.3) * np.minimum(1, (1.06 - t) / 0.05), 0.72)
def burst(seed):
    r = np.random.default_rng(seed); n = int(1.05 * SR); t = np.arange(n) / SR
    f = 62 + 120 * np.exp(-t * 22); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 8.5) * 1.6
    x += band(r.standard_normal(n), 90, 520) * np.exp(-t * 11) * 3.4
    x += band(r.standard_normal(n), 500, 2100) * np.exp(-t * 34) * 1.3
    x += band(r.standard_normal(n), 120, 420) * np.exp(-((t - 0.17) / 0.15) ** 2) * 0.9
    for i in range(15):
        at = int((0.2 + 0.62 * r.random() ** 0.8) * SR); m = min(n - at, int(0.13 * SR)); x[at:at + m] += stone(r, m, 190 + 420 * r.random(), 30 + 20 * r.random()) * 0.28 * (0.4 + r.random()) * (1.1 - at / n)
    return norm(np.tanh(x * 1.25) * np.minimum(1, (1.05 - t) / 0.1), 0.92)
def venom(seed):
    r = np.random.default_rng(seed); n = int(0.72 * SR); t = np.arange(n) / SR
    x = band(r.standard_normal(n), 180, 900) * np.exp(-t * 30) * 3
    for i in range(12):
        at = int((0.01 + 0.3 * r.random()) * SR); m = int(0.05 * SR); u = np.arange(m) / SR; h = 260 + 420 * r.random(); x[at:at + m] += np.sin(2 * np.pi * (h * u + h * 5 * u * u)) * np.exp(-u * 75) * 0.5 * r.random()
    x += band(r.standard_normal(n), 1600, 3600) * np.exp(-((t - 0.16) / 0.2) ** 2) * (0.3 + slow(r, n, 60)) * 0.34
    return norm(np.tanh(x) * np.minimum(1, (0.72 - t) / 0.1), 0.7)
for name, f, seeds in (('cult_ground', ground, (3, 8)), ('cult_burst', burst, (5, 11)), ('venom_lands', venom, (2, 9))):
    for i, s in enumerate(seeds):
        x = f(s); p = '%s/%s_%d.mp3' % (out, name, i + 1)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '96k', p], input=(x * 32767).astype('<i2').tobytes(), check=True)
        P = np.abs(np.fft.rfft(x)) ** 2; q = np.fft.rfftfreq(len(x), 1 / SR)
        print('%s: %.2f s, middle %.0f Hz, under 250 Hz %.0f of 100, over 3000 %.1f, rms %.1f dB' % (os.path.basename(p), len(x) / SR, (P * q).sum() / P.sum(), 100 * P[q < 250].sum() / P.sum(), 100 * P[q > 3000].sum() / P.sum(), 20 * np.log10(np.sqrt((x ** 2).mean()))))
