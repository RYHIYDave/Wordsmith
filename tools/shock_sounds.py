"""Shock's sounds (the damage words reworked, words.gd SHOCK and GROUND_STATES), made in code: no outside service.

  shock_beat_1..3    Shock's beat: one crack a beat, however many bolts fly (monsters.gd _shock_beat).
  shock_ground_1..3  Shocked Ground taking hold of an enemy: a soft fizz up out of the ground (wakes.gd _ground_shock).

Each take: MP3, 48 kHz mono, 128 kbps (assets/sound/README.md), levelled by ffmpeg's loudnorm. Run from the repository's root:
  python3 tools/shock_sounds.py <out dir>        (numpy and ffmpeg; writes the mp3s there)
"""
import os
import subprocess
import sys
import wave

import numpy as np

SR = 48000


def t_of(secs):
    return np.arange(int(SR * secs)) / SR


def band(x, lo, hi, soft=0.25):
    """Band-pass by the spectrum, with soft shoulders (a fraction of each edge, in octaves)."""
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    g = np.ones_like(f)
    with np.errstate(divide="ignore"):
        lf = np.log2(np.maximum(f, 1e-3))
    if lo > 0:
        g *= np.clip((lf - np.log2(lo)) / soft + 1, 0, 1)
    if hi < SR / 2:
        g *= np.clip((np.log2(hi) - lf) / soft + 1, 0, 1)
    return np.fft.irfft(X * g, len(x))


def env(t, attack, decay):
    a = np.clip(t / max(attack, 1e-5), 0, 1)
    return a * np.exp(-t / decay)


def pad(x, secs):
    out = np.zeros(int(SR * secs))
    out[: min(len(x), len(out))] += x[: len(out)]
    return out


def crackle(rng, secs, rate, decay, lo=1500, hi=9000):
    """Sparks: short clicks at random, thinning out."""
    t = t_of(secs)
    x = np.zeros_like(t)
    n = int(rate * secs)
    for at in np.sort(rng.exponential(decay, n)):
        i = int(at * SR)
        if i >= len(x) - 200:
            continue
        L = rng.integers(20, 120)
        x[i : i + L] += rng.uniform(-1, 1, L) * np.exp(-np.arange(L) / (L / 4)) * rng.uniform(0.3, 1.0)
    return band(x, lo, hi)


def buzz(rng, secs, f0, jitter=0.03):
    """An electric buzz: a sawtooth whose pitch wanders, rich in edges."""
    t = t_of(secs)
    f = f0 * (1 + jitter * np.cumsum(rng.normal(0, 1, len(t))) / np.sqrt(SR))
    ph = np.cumsum(f) / SR
    return 2 * (ph % 1) - 1


def grit(x, drive):
    """Soft clipping: the peaks rounded off so it is heard on a phone without being loud, and a little electric grit."""
    x = x / (np.max(np.abs(x)) + 1e-9)
    return np.tanh(drive * x) / np.tanh(drive)


def beat(seed):
    """THE BEAT: a bolt's crack (a bright snap), a body to it (the screen's knock, kept above a phone's floor), a short
    buzzing sizzle that dies in a third of a second. Short and with no ringing tail, so every 2 s does not wear."""
    rng = np.random.default_rng(seed)
    L = 0.55
    t = t_of(L)
    snap = band(rng.normal(0, 1, len(t)), 1200, 12000) * env(t, 0.0008, 0.014)
    # (a second, smaller snap a hair after: a bolt is never one clean edge)
    d = int(rng.uniform(0.012, 0.03) * SR)
    snap2 = np.zeros_like(t)
    snap2[d:] = (band(rng.normal(0, 1, len(t)), 2500, 10000) * env(t, 0.0006, 0.009))[: len(t) - d] * rng.uniform(0.4, 0.7)
    f_body = rng.uniform(210, 250)
    body = np.sin(2 * np.pi * np.cumsum(f_body * (1 + 0.5 * np.exp(-t / 0.02))) / SR) * env(t, 0.002, 0.05)
    hum = band(buzz(rng, L, rng.uniform(110, 135)), 500, 6000) * env(t, 0.004, 0.08)
    # (the sizzle: the buzz chopped by the sparks)
    sp = crackle(rng, L, 160, 0.07)
    x = 1.0 * snap + snap2 + 0.35 * body + 0.7 * hum + 1.0 * sp
    fade = np.clip((L - t) / 0.08, 0, 1)
    return grit(x, 4.0) * fade


def ground(seed):
    """SHOCKED GROUND TAKES HOLD: a soft fizz rising out of the ground to a small tick, and gone; no crack, so it never
    reads as a bolt, and quiet."""
    rng = np.random.default_rng(seed)
    L = 0.42
    t = t_of(L)
    rise = np.clip(t / 0.16, 0, 1) ** 2 * np.exp(-np.clip(t - 0.16, 0, None) / 0.07)
    fizz = band(rng.normal(0, 1, len(t)), 2500, 9000) * rise
    hum = band(buzz(rng, L, rng.uniform(220, 260), 0.05), 400, 4000) * rise
    sp = crackle(rng, L, 90, 0.08, 2000, 8000)
    sp *= np.clip(t / 0.06, 0, 1)
    tick = np.zeros_like(t)
    i = int(rng.uniform(0.15, 0.18) * SR)
    tt = t[: len(t) - i]
    tick[i:] = band(rng.normal(0, 1, len(t)), 3000, 11000)[: len(tt)] * env(tt, 0.0005, 0.006)
    x = 0.45 * fizz + 0.35 * hum + 0.6 * sp + 0.6 * tick
    return grit(x, 2.5) * np.clip((L - t) / 0.06, 0, 1)


def write(path, x, lufs, peak):
    x = x / (np.max(np.abs(x)) + 1e-9) * 0.7
    tmp = path + ".wav"
    with wave.open(tmp, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((x * 32767).astype("<i2").tobytes())
    # (levelled as one pass: linear gain to the loudness, the peak held under `peak`)
    m = subprocess.run(["ffmpeg", "-hide_banner", "-i", tmp, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    i_now = float(m.split("I:")[-1].split("LUFS")[0])
    p_now = float(m.split("Peak:")[-1].split("dBFS")[0])
    gain = min(lufs - i_now, peak - p_now)
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", tmp, "-af", "volume=%.2fdB" % gain,
                    "-ar", str(SR), "-ac", "1", "-c:a", "libmp3lame", "-b:a", "128k", path], check=True)
    os.remove(tmp)


def main():
    out = sys.argv[1] if len(sys.argv) > 1 else "assets/sound"
    os.makedirs(out, exist_ok=True)
    # (the beat about 6 dB under a hit's zap as recorded (its sound is sharp, so it is heard over that), played at 0.6)
    for k, seed in enumerate([11, 23, 37], 1):
        write(os.path.join(out, "shock_beat_%d.mp3" % k), beat(seed), -21.0, -4.0)
    # (the ground's fizz about as quiet as the menus' clicks)
    for k, seed in enumerate([5, 8, 13], 1):
        write(os.path.join(out, "shock_ground_%d.mp3" % k), ground(seed), -22.0, -8.0)


if __name__ == "__main__":
    main()
