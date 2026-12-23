#!/usr/bin/env python3
"""The Moth anew, the sound of her end (godot/assets/sound/moth_fall_1/2.mp3), out of the game's own `gust` and `page_turn`: a rush of
wings that slows and thins, one dry flutter, then nothing.   python3 tools/moth_anew_fall.py   (needs numpy and ffmpeg)"""
import os, subprocess
import numpy as np
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../godot/assets/sound/"); R = 44100

def load(n):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", D + n + ".mp3", "-f", "f32le", "-ac", "1", "-ar", str(R), "-"], capture_output=True, check=True).stdout
    a = np.frombuffer(raw, np.float32); return a / np.abs(a).max()

def thin(a, k):   # (the low end taken away: k 0 whole, 1 only what rustles)
    F = np.fft.rfft(a); f = np.fft.rfftfreq(len(a), 1 / R); c = 60 * 40 ** k
    return np.fft.irfft(F * (f / c) ** 2 / (1 + (f / c) ** 2), len(a))

def beat(src, rng, long, k):
    n = int(long * R); loud = n // 2 + int(np.argmax(np.cumsum(np.abs(src))[n:] - np.cumsum(np.abs(src))[:-n]))
    at = int(np.clip(loud - n // 2 + rng.integers(-n // 3, n // 3 + 1), 0, len(src) - n))
    e = np.linspace(0, 1, n); return thin(src[at:at + n] * np.minimum(1, e * 9) * (1 - e) ** 1.4, k)

for take in (1, 2):
    rng = np.random.default_rng(20 + take); gust, page = load("gust_%d" % take), load("page_turn_%d" % take); out = np.zeros(int(4.6 * R))
    def put(t, a, v):
        i = int(t * R); out[i:i + len(a)] += a[:len(out) - i] * v
    t = 0.0
    while t < 3.0:
        k = t / 3.0
        put(t, beat(gust, rng, 0.26 - 0.08 * k, 0.75 * k), (1 - k) ** 1.5 * 0.9)
        put(t + 0.01, beat(page, rng, 0.14, 0.3 + 0.7 * k), 0.30 * (1 - 0.55 * k) + 0.08)
        t += 0.062 + 0.20 * k * k + rng.uniform(0, 0.012)
    for j, v in enumerate((0.42, 0.32, 0.20, 0.08)):      # (the one flutter)
        put(3.62 + 0.055 * j, beat(page, rng, 0.09, 1.0), v)
    out *= 0.8 / np.abs(out).max()
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(R), "-ac", "1", "-i", "-", "-b:a", "128k", D + "moth_fall_%d.mp3" % take], input=out.astype(np.float32).tobytes(), check=True)
