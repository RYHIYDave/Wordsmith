#!/usr/bin/env python3
"""THE PORTAL HEARD, for nobody here can: what check_portal.gd --part=sounds says has sounded, against what the run's own sound holds.
   python3 tools/portal_ears.py <the run's log> <its .avi or .wav>   (godot ... --write-movie <file>.avi -- --only=portal --part=sounds --townanew=1 --portal=1)
   Of each: when, from the start of its wheel; the loudest 50 ms in the 0.2 s after it, in dB, and in the 0.12 s before it."""
import re, subprocess, sys
import numpy as np
log = open(sys.argv[1]).read()
raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', sys.argv[2], '-ac', '1', '-ar', '48000', '-f', 's16le', '-'], capture_output=True, check=True).stdout
a = np.frombuffer(raw, np.int16) / 32768.0
clock, frame = re.search(r'PORTAL ZERO ([\d.]+) (\d+)', log).groups(); off = int(frame) / 30.0 - float(clock)   # (the film's own seconds, from the portal's)
def loud(s0, s1):
    x = a[max(0, int(s0 * 48000)):int(s1 * 48000)]; n = 2400
    if len(x) < n: return -99.0
    return 20 * np.log10(max(1e-5, max(np.sqrt(np.mean(x[i:i + n] ** 2)) for i in range(0, len(x) - n + 1, 480))))
S = [(float(t), n) for t, n in re.findall(r'PORTAL SOUND ([\d.]+) (\w+)', log)]
M = [(float(t), n) for t, n in re.findall(r'PORTAL MOMENT ([\d.]+) (.+)', log)]
zero, last = 0.0, None
for t, k, n in sorted([(t, 0, n) for t, n in M] + [(t, 1, n) for t, n in S]):
    if k == 0:
        if n.startswith('begins') or n == 'thrown': zero, last = t, None
        print('%6.2f  -- %s' % (t - zero, n)); continue
    gap = '' if last is None or 'clack' not in n and n not in ('pt_lock', 'pt_black') else '  %.2f after the clack before' % (t - last)
    if 'clack' in n: last = t
    print('%6.2f  %-11s %6.1f dB  before %6.1f%s' % (t - zero, n, loud(t + off, t + off + 0.2), loud(t + off - 0.12, t + off), gap))
print('the loudest dot of the whole run: %.3f of 1' % np.abs(a).max())
