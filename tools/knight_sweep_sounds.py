#!/usr/bin/env python3
"""THE KING'S KNIGHT'S LOW SWEEP, HOW IT SOUNDS, made by sums alone: python3 tools/knight_sweep_sounds.py
godot/assets/sound/knight_sweep_turn_1.mp3 (his plate as he turns and sinks: lapped plates knocking, each its own ring, soon dead; the last of it settling) and
knight_sweep_blade_1.mp3, _2 (the rush of a blade as broad as a plank, deep, that comes and is past; its point over the paving; the plate caught up by it)."""
import subprocess, sys
import numpy as np
SR = 44100
OUT = 'godot/assets/sound/'


def band(n, lo, hi, rng, slope=1.0):
    """noise between lo and hi, soft at both ends"""
    f = np.fft.rfftfreq(n, 1 / SR)
    s = np.fft.rfft(rng.standard_normal(n))
    g = 1 / (1 + (lo / np.maximum(f, 1)) ** (4 * slope)) / (1 + (f / hi) ** (4 * slope))
    x = np.fft.irfft(s * g, n)
    return x / np.abs(x).max()


def bell(n, at, f0, k, dead, rng):
    """one plate knocked: a few tones that do not fit each other, and the knock"""
    t = np.arange(n) / SR - at
    on = t >= 0
    u = np.where(on, t, 0)
    x = np.zeros(n)
    for m, a in ((1, 1), (1.62, .7), (2.37, .45), (3.4, .22), (4.7, .1)):
        x += a * np.sin(2 * np.pi * f0 * m * (1 + rng.uniform(-.02, .02)) * u + rng.uniform(0, 6)) * np.exp(-u / (dead / m ** .7))
    x += 1.1 * band(n, 90, 700, rng) * np.exp(-u / .018)
    return x * on * k * np.minimum(1, u / .0015)


def turn(seed=5):
    rng = np.random.default_rng(seed)
    n = int(SR * 1.0)
    t = np.arange(n) / SR
    x = np.zeros(n)
    # (his foot set; the plates over each other as the shoulders go round, closer and closer; the last settling)
    x += np.sin(2 * np.pi * (78 - 30 * np.minimum(1, (t - .22) / .1)) * (t - .22)) * np.where(t > .22, np.exp(-(t - .22) / .07), 0) * 1.5
    for at, f, k, d in ((.10, 330, .35, .05), (.235, 210, .75, .08), (.33, 420, .4, .05), (.40, 285, .55, .06), (.47, 510, .34, .045), (.52, 350, .5, .06), (.60, 250, .55, .07), (.71, 300, .3, .05), (.76, 190, .6, .09)):
        x += bell(n, at, f, k, d, rng)
    # (leather drawn tight)
    x += .16 * band(n, 180, 620, rng) * np.sin(np.pi * np.clip((t - .25) / .45, 0, 1)) ** 2 * (.6 + .4 * np.sign(np.sin(2 * np.pi * 31 * t)))
    return x


def blade(seed):
    rng = np.random.default_rng(seed)
    n = int(SR * 1.05)
    t = np.arange(n) / SR
    # (the air: up over a tenth of a second, over the place he strikes at .13, away more slowly; higher as it is quickest)
    env = np.where(t < .13, (t / .13) ** 1.7, np.exp(-(t - .13) / .12))
    fast = np.where(t < .13, (t / .13) ** 1.7, np.exp(-(t - .13) / .07))
    x = .8 * band(n, 110, 240, rng) * env + 1.5 * band(n, 220, 520, rng) * env * fast ** .5 + .6 * band(n, 500, 1200, rng) * fast ** 2
    # (its own weight, a low breath under it)
    x += .42 * np.sin(2 * np.pi * (70 * t + 36 * .1 * (1 - np.exp(-t / .1)))) * env
    # (steel on stone from .1 to .22: a rasp of many small catches, ringing short; two skips in it)
    r = np.clip((t - .085) / .02, 0, 1) * np.exp(-np.maximum(0, t - .2) / .035)
    r *= 1 - .75 * np.exp(-((t - .135) / .006) ** 2) - .6 * np.exp(-((t - .185) / .005) ** 2)
    catches = np.zeros(n)
    for at in np.cumsum(rng.uniform(.0015, .0055, 90)) + .085:
        i = int(at * SR)
        if i < n - 900:
            u = np.arange(900) / SR
            catches[i:i + 900] += rng.uniform(.4, 1) * np.sin(2 * np.pi * rng.uniform(780, 1350) * u) * np.exp(-u / .004)
    x += (.62 * catches / np.abs(catches).max() + .4 * band(n, 600, 1900, rng)) * r
    # (and he is hauled after it: his plate, his dragged foot)
    x += bell(n, .27, 230, .3, .07, rng) + bell(n, .36, 320, .22, .05, rng)
    x += .28 * band(n, 110, 420, rng) * np.sin(np.pi * np.clip((t - .2) / .3, 0, 1)) ** 2
    return x


def put(name, x):
    x = np.tanh(1.3 * x / np.abs(x).max())
    n = len(x)
    x[-int(.12 * SR):] *= np.linspace(1, 0, int(.12 * SR)) ** 1.5
    x *= .82 / np.abs(x).max()
    p = np.abs(np.fft.rfft(x)) ** 2
    f = np.fft.rfftfreq(n, 1 / SR)
    print('%s: %.2f s, middle %d Hz, under 250 Hz %d of 100, over 3000 %.1f' % (name, n / SR, (p * f).sum() / p.sum(), 100 * p[f < 250].sum() / p.sum(), 100 * p[f > 3000].sum() / p.sum()))
    raw = (np.clip(x, -1, 1) * 32767).astype('<i2').tobytes()
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '128k', OUT + name + '.mp3'], input=raw, check=True)


put('knight_sweep_turn_1', turn())
put('knight_sweep_blade_1', blade(3))
put('knight_sweep_blade_2', blade(11))
