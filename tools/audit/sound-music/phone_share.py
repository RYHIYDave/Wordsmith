#!/usr/bin/env python3
"""Audit: how much of each sound a phone's speaker gives back. A phone speaker gives little below about 300 Hz: the share of each
file's energy above 300 Hz and above 500 Hz (power spectrum of the whole file, mono), and what that leaves in dB (10 log10 share:
-9 dB means about a ninth of its energy is left). usage: phone_share.py file... > out.tsv"""
import sys, subprocess, numpy as np
R = 24000
print('file\tsecs\tabove300_pct\tabove500_pct\tleft300_db\tleft500_db')
for f in sys.argv[1:]:
    raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', str(R), '-'])
    x = np.frombuffer(raw, dtype=np.float32).astype(np.float64)
    if len(x) < 64 or not np.any(x):
        print(f"{f}\t{len(x)/R:.2f}\t\t\t\t"); continue
    n = 8192; tot = np.zeros(n // 2 + 1)
    w = np.hanning(n)
    for s in range(0, max(1, len(x) - n + 1), n // 2):
        seg = x[s:s + n]
        if len(seg) < n: seg = np.pad(seg, (0, n - len(seg)))
        tot += np.abs(np.fft.rfft(seg * w)) ** 2
    fr = np.fft.rfftfreq(n, 1 / R)
    e = tot[fr >= 20].sum()
    a3 = tot[fr >= 300].sum() / e; a5 = tot[fr >= 500].sum() / e
    print(f"{f}\t{len(x)/R:.2f}\t{a3*100:.1f}\t{a5*100:.1f}\t{10*np.log10(max(a3,1e-9)):.1f}\t{10*np.log10(max(a5,1e-9)):.1f}")
    sys.stdout.flush()
