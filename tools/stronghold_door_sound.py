#!/usr/bin/env python3
"""THE STRONGHOLD'S DOOR SWINGS (godot/assets/sound/hold_door_1.mp3, _2): made here, no recording and no service. Two heavy leaves: they give with a knock, their hinges
   groan as they turn (1.5 s, act1/hold_gate.gd SWUNG), both come home against the wall, and the wall answers. python3 tools/stronghold_door_sound.py"""
import subprocess
import numpy as np
R = 44100

def low(x, f, n=2):
    k = np.exp(-2 * np.pi * f / R)
    from itertools import repeat
    for _ in repeat(None, n):
        y = np.empty_like(x); a = 0.0
        for i, v in enumerate(x): a = v * (1 - k) + a * k; y[i] = a
        x = y
    return x

def ring(x, f, q):
    """A body that answers at `f`."""
    w = 2 * np.pi * f / R; r = np.exp(-w / (2 * q)); a, b = 2 * r * np.cos(w), -r * r
    y = np.zeros_like(x); p = s = 0.0
    for i, v in enumerate(x): c = v * (1 - r) + a * p + b * s; y[i] = c; s, p = p, c
    return y

for take, seed in ((1, 5), (2, 11)):
    g = np.random.default_rng(seed); n = int(R * 2.5); t = np.arange(n) / R; out = np.zeros(n)
    noise = g.normal(size=n)
    # the groan: a hinge sticks and slips, some forty times a second, slower as the leaf comes round; its board and the arch over it answer
    rate = 46 - 16 * np.clip(t / 1.5, 0, 1) + 5 * np.sin(t * (7 + take)) ; ph = np.cumsum(rate / R); slips = (np.diff(np.floor(ph), prepend=0) > 0) * (0.6 + 0.6 * g.random(n))
    swell = np.clip(t / 0.35, 0, 1) * np.clip((1.52 - t) / 0.16, 0, 1) * (0.65 + 0.35 * np.sin(t * 5.1 + take))
    groan = ring(slips, 172, 9) + 0.8 * ring(slips, 291 + 12 * take, 11) + 0.6 * ring(slips, 468, 9)
    out += 1.5 * swell * groan / np.abs(groan).max()
    # the weight of it over the sill
    drag = low(noise, 150, 3); out += 0.55 * swell * drag / np.abs(drag).max()
    # it gives; it comes home, one leaf a breath after the other
    for at, k in ((0.0, 0.42), (1.5, 1.0), (1.555 + 0.02 * take, 0.6)):
        u = t - at; on = u >= 0; u = np.where(on, u, 0)
        blow = np.sin(2 * np.pi * (52 * u + 3.4 * (1 - np.exp(-u * 24)))) * np.exp(-u * 8.5) + 0.5 * np.sin(2 * np.pi * 163 * u) * np.exp(-u * 19)
        knock = low(noise * np.exp(-u * 55) * on, 900, 1)
        out += on * k * (0.75 * blow + 1.3 * knock / (np.abs(knock).max() + 1e-9))
    tail = np.zeros(n)
    for d, k in ((0.047, 0.3), (0.081, 0.22), (0.133, 0.15), (0.211, 0.09)): m = int(d * R); tail[m:] += out[:-m] * k
    out = np.tanh(1.25 * (out + low(tail, 700, 1))); out *= np.clip((2.5 - t) / 0.25, 0, 1); out *= 0.84 / np.abs(out).max()
    F = np.abs(np.fft.rfft(out)) ** 2; f = np.fft.rfftfreq(n, 1 / R)
    print(f'hold_door_{take}: middle {np.sum(F * f) / F.sum():.0f} Hz, under 250 Hz {100 * F[f < 250].sum() / F.sum():.0f} of 100, above 3000 {100 * F[f > 3000].sum() / F.sum():.1f}')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(R), '-ac', '1', '-i', '-', '-b:a', '128k', f'godot/assets/sound/hold_door_{take}.mp3'], input=out.astype('<f4').tobytes(), check=True)
