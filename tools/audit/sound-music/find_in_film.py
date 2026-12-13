# Audit: is a music file playing in a film's sound, and how loud? The film's sound at <film s> for <len> s correlated with the
# file round <file s>; the best match's gain (1.0 = as loud as the file itself) and the rest. A gain near 0 at the wrong offset
# is the control. usage: find_in_film.py <film sound> <film s> <music file> <file s> [len]
import subprocess, sys, numpy as np
R = 16000
def dec(f, ss, t): return np.frombuffer(subprocess.check_output(['ffmpeg', '-v', 'error', '-ss', str(max(0, ss)), '-t', str(t), '-i', f, '-f', 'f32le', '-ac', '1', '-ar', str(R), '-']), dtype=np.float32).astype(float)
L = float(sys.argv[5]) if len(sys.argv) > 5 else 6.0
film = dec(sys.argv[1], float(sys.argv[2]), L); ref = dec(sys.argv[3], float(sys.argv[4]) - 1.5, L + 3)
c = np.correlate(ref, film, 'valid'); b = int(np.argmax(np.abs(c))); seg = ref[b:b + len(film)]
g = np.dot(film, seg) / np.dot(seg, seg); seg0 = ref[:len(film)]; g0 = np.dot(film, seg0) / np.dot(seg0, seg0)
db = lambda v: 20 * np.log10(np.sqrt(np.mean(v ** 2)) + 1e-12)
print(f"found at {b / R - 1.5:+.2f} s, gain {g:.2f}; its part of the film {db(g * seg):.1f} dB, the rest {db(film - g * seg):.1f} dB; control gain {g0:.2f}")
