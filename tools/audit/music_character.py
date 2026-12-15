#!/usr/bin/env python3
"""The level music measured, to set new songs beside the old (docs/sound/2026-12-15_songs_to_make.md): for each file its tempo
(onset-strength autocorrelation, 60 to 200 beats a minute; the strongest, with the next-best for a check), its key and mode
(chroma against the Krumhansl-Kessler profiles; a guess at best for distorted, drum-heavy music, so its strength is given), its
loudness (EBU R128 integrated), its share of energy under 150 Hz (bass and kick) and above 2 kHz (cymbals, bright guitars), its
spectral centroid (brightness), and how much of it is drums against sustained sound (onset strength against level). Measured,
not heard. usage: music_character.py <file>..."""
import sys, subprocess, re, numpy as np
R = 22050
NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
MAJ = np.array([6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88])
MIN = np.array([6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17])
def lufs(f):
    r = subprocess.run(['ffmpeg', '-nostats', '-i', f, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r)[-1])
print('file\tsecs\tbpm\tbpm2\tkey\tkey_strength\tlufs\tbass_lt150_pct\ttreble_gt2k_pct\tcentroid_hz\tpercussive')
for f in sys.argv[1:]:
    x = np.frombuffer(subprocess.check_output(['ffmpeg', '-v', 'error', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', str(R), '-']), dtype=np.float32).astype(np.float64)
    n, hop = 2048, 512
    frames = np.lib.stride_tricks.sliding_window_view(x, n)[::hop] * np.hanning(n)
    S = np.abs(np.fft.rfft(frames, axis=1)); fr = np.fft.rfftfreq(n, 1 / R)
    # tempo
    lg = np.log1p(S[:, fr < 8000] * 10); flux = np.maximum(0, np.diff(lg, axis=0)).sum(axis=1)
    flux = flux - np.convolve(flux, np.ones(16) / 16, 'same'); flux = np.maximum(flux, 0)
    ac = np.correlate(flux, flux, 'full')[len(flux) - 1:]
    fps = R / hop; lags = np.arange(len(ac)); bpm = 60 * fps / np.maximum(lags, 1)
    ok = (bpm >= 60) & (bpm <= 200)
    w = ac * np.exp(-0.5 * (np.log2(np.maximum(bpm, 1) / 120) / 1.0) ** 2)
    idx = np.where(ok)[0]; best = idx[np.argsort(w[idx])[::-1]]
    b1 = bpm[best[0]]; b2 = next((bpm[k] for k in best if abs(np.log2(bpm[k] / b1)) > 0.1), 0)
    # key
    P = (S ** 2)[:, (fr > 55) & (fr < 2000)]; pf = fr[(fr > 55) & (fr < 2000)]
    pc = np.round(12 * np.log2(pf / 261.63)).astype(int) % 12
    chroma = np.array([P[:, pc == k].sum() for k in range(12)]); chroma /= chroma.sum()
    sc = []
    for k in range(12):
        sc.append((np.corrcoef(chroma, np.roll(MAJ, k))[0, 1], NAMES[k] + ' major'))
        sc.append((np.corrcoef(chroma, np.roll(MIN, k))[0, 1], NAMES[k] + ' minor'))
    sc.sort(reverse=True)
    E = (S ** 2).sum(axis=0); tot = E[fr > 20].sum()
    bass = E[(fr > 20) & (fr < 150)].sum() / tot; treb = E[fr > 2000].sum() / tot
    cen = (E * fr).sum() / E.sum()
    perc = flux.mean() / (np.sqrt((x ** 2).mean()) * 1000 + 1e-9)
    print(f"{f.split('/')[-1]}\t{len(x)/R:.1f}\t{b1:.1f}\t{b2:.1f}\t{sc[0][1]}\t{sc[0][0]:.2f}\t{lufs(f):.1f}\t{bass*100:.0f}\t{treb*100:.1f}\t{cen:.0f}\t{perc:.2f}", flush=True)
