#!/usr/bin/env python3
"""THE CRIER'S HORN, made by sums alone (no recording, no service): python3 tools/crier_horn_sounds.py [out dir]  -> godot/assets/sound/:
 cf_horn_1, _2   the blast: two metres of brass blown by a huge man. Two seconds of it from its first instant, its lips rattling, a floor under it that is felt more than heard; let go, the
                 square's fronts give it back three times, each duller, and it is gone. It bends as it goes on (no note is held): that is a man's breath in it, not an organ
 cf_swell_1      the breath before it: 0.78 s of air drawn in through the brass, and the brass beginning to growl under it"""
import os, subprocess, sys, wave
import numpy as np
SR = 48000
out = sys.argv[1] if len(sys.argv) > 1 else 'godot/assets/sound'
def band(x, lo, hi, p=4):
    f = np.fft.rfft(x); q = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(f / (1 + (lo / np.maximum(q, 1)) ** p) / (1 + (q / hi) ** p), len(x))
def slow(r, n, hz):
    k = max(3, int(n / SR * hz) + 3); return np.interp(np.arange(n), np.linspace(0, n, k), r.standard_normal(k))
def brass(r, f, loud, n):
    """One horn: its harmonics, each coming up only as it is blown hard (that is what makes brass of it), the lips' own rattle on all of them."""
    x = np.zeros(n); ph = np.cumsum(f) / SR + r.random()
    for k in range(1, 34):
        hz = k * f.mean()
        if hz > 2600: break
        # (the bell of the horn: strongest from 100 to 420 Hz, a mouth of its own about 600)
        body = (1 - 0.62 * np.exp(-(hz / 62) ** 2)) / (1 + (hz / 430) ** 2.3) + 0.26 * np.exp(-((hz - 640) / 170) ** 2)
        x += np.sin(2 * np.pi * k * ph + 0.35 * np.sin(k * 1.7)) * body * loud ** (0.6 + 0.16 * k)
    return x
def horn(seed, base, bend):
    r = np.random.default_rng(seed); L = 3.55; n = int(L * SR); t = np.arange(n) / SR
    # its loudness: there at once, sags a little, is pushed twice more, and is cut off at 2.02 s
    push = 1 - 0.20 * np.exp(-((t - 0.62) / 0.22) ** 2) + 0.10 * np.exp(-((t - 1.05) / 0.2) ** 2) - 0.14 * np.exp(-((t - 1.42) / 0.16) ** 2) + 0.12 * np.exp(-((t - 1.78) / 0.16) ** 2)
    loud = np.minimum(1, t / 0.035) * push * np.where(t < 1.98, 1, np.exp(-(t - 1.98) / 0.055)) * (1 + 0.05 * slow(r, n, 9))
    loud = loud.clip(0, 1.2)
    # its pitch: scoops up into it, wavers, sinks at the end
    f = base * (1 - 0.13 * np.exp(-t / 0.05) + 0.010 * slow(r, n, 6) + bend * np.interp(t, [0, 0.5, 1.1, 1.6, 2.1, 4], [0, 0, 0.5, 0.2, -1.6, -2.4]))
    rattle = 1 + 0.30 * np.sin(2 * np.pi * np.cumsum(23 + 4 * slow(r, n, 7)) / SR) * (0.6 + 0.4 * np.minimum(1, t / 0.3))
    x = brass(r, f, loud, n) + 0.8 * brass(r, f * 1.007, loud, n) + 0.34 * brass(r, f * 1.498, loud * 0.9, n) + 0.5 * brass(r, f * 0.5 * 1.002, loud, n)
    x *= rattle; x /= np.abs(x).max()
    sub = np.sin(2 * np.pi * np.cumsum(f * 0.5) / SR) * loud + 0.8 * np.sin(2 * np.pi * np.cumsum(f) / SR) * loud
    wind = band(r.standard_normal(n), 120, 700) * 2 * loud * (0.7 + 0.3 * np.abs(slow(r, n, 14)))
    hit = np.sin(2 * np.pi * np.cumsum(48 + 70 * np.exp(-t * 26)) / SR) * np.exp(-t * 7.5) * np.minimum(1, t / 0.004) + band(r.standard_normal(n), 70, 420) * np.exp(-t * 16) * 2.2
    dry = np.tanh((1.5 * x + 0.24 * sub + 0.16 * wind + 0.55 * hit) * 1.25)
    # the square: three fronts give it back, each farther and duller, and the air between them hangs a while
    wet = np.zeros(n)
    for late, k, hi in ((0.24, 0.50, 900), (0.52, 0.40, 620), (0.86, 0.28, 420)):
        m = int(late * SR); wet[m:] += band(dry, 60, hi)[:n - m] * k
    m = int(1.5 * SR); u = np.arange(m) / SR; ir = band(r.standard_normal(m), 70, 520) * np.exp(-u * 2.8) * np.minimum(1, u / 0.05); ir /= np.sqrt((ir ** 2).sum())
    wet += np.fft.irfft(np.fft.rfft(dry, 2 * n) * np.fft.rfft(ir, 2 * n), 2 * n)[:n] * 0.55
    x = np.tanh((dry + wet) * 0.95) * np.minimum(1, (L - t) / 0.5)
    return band(x, 34, 3200)
def swell(seed):
    r = np.random.default_rng(seed); L = 0.80; n = int(L * SR); t = np.arange(n) / SR; up = (t / 0.76).clip(0, 1)
    air = np.zeros(n)
    for lo, hi, a, b in ((110, 260, 0.0, 1.1), (240, 620, 0.1, 0.9), (560, 1300, 0.35, 0.34)):
        air += band(r.standard_normal(n), lo, hi) * ((up - a) / (1 - a)).clip(0, 1) ** 1.6 * b * (0.8 + 0.2 * np.abs(slow(r, n, 16)))
    air /= np.abs(air).max()
    f = np.interp(t, [0, 0.4, 0.8], [36, 42, 56]); growl = brass(r, f, 0.75 * up ** 1.7, n); growl /= np.abs(growl).max()
    x = np.tanh((air * 0.9 + growl * 0.75 * up ** 1.2 + 0.5 * np.sin(2 * np.pi * np.cumsum(f) / SR) * up ** 2) * 1.5)
    return band(x, 34, 1800) * np.minimum(1, (L - t) / 0.03) * np.minimum(1, t / 0.05)
def write(name, x, lufs, peak):
    p = '%s/%s.mp3' % (out, name); w = p + '.wav'; x = x / np.abs(x).max() * 0.7
    def wav(y):
        with wave.open(w, 'wb') as f: f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((y.clip(-1, 1) * 32767).astype('<i2').tobytes())
    def loud():
        m = subprocess.run(['ffmpeg', '-hide_banner', '-i', w, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
        return float(m.split('I:')[-1].split('LUFS')[0]), float(m.split('Peak:')[-1].split('dBFS')[0])
    wav(x)
    for i in range(3):
        # (to its loudness; what stands over the peak is pressed down, not cut)
        x = x * 10 ** ((lufs - loud()[0]) / 20); top = 10 ** (peak / 20); a = np.abs(x); x = np.where(a > 0.75 * top, np.sign(x) * (0.75 * top + 0.25 * top * np.tanh((a - 0.75 * top) / (0.25 * top))), x); wav(x)
    i, pk = loud(); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', w, '-ar', str(SR), '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '128k', p], check=True); os.remove(w)
    P = np.abs(np.fft.rfft(x)) ** 2; q = np.fft.rfftfreq(len(x), 1 / SR); s = lambda a, b: 100 * P[(q >= a) & (q < b)].sum() / P.sum()
    print('%s: %.2f s, %.1f LUFS, peak %.1f dB; under 250 Hz %.0f of 100, under 1000 %.0f, 100 to 1000 (what a phone gives) %.0f, over 3000 %.2f' % (name, len(x) / SR, i, pk, s(0, 250), s(0, 1000), s(100, 1000), s(3000, 1e5)))
if __name__ == '__main__':
    write('cf_horn_1', horn(4, 58.3, 0.020), -14.8, -1.5)
    write('cf_horn_2', horn(9, 51.9, 0.026), -14.8, -1.5)
    write('cf_swell_1', swell(6), -20.5, -5.0)
