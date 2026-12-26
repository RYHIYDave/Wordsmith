# HOW A FILM SOUNDS, in one line: python3 tools/city_two_sound.py <film.mp4> [from to, seconds]
import subprocess, sys
import numpy as np
a = ['-ss', sys.argv[2], '-to', sys.argv[3]] if len(sys.argv) > 3 else []
x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', *a, '-i', sys.argv[1], '-ac', '1', '-ar', '44100', '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
n = 4096; f = np.fft.rfftfreq(n, 1 / 44100)
p = sum(abs(np.fft.rfft(x[i:i + n] * np.hanning(n))) ** 2 for i in range(0, len(x) - n, n)); p = p / p.sum()
print('centre %.0f Hz, under 250 Hz %.0f%%, over 3000 Hz %.0f%%, %.1f dB' % ((f * p).sum(), 100 * p[f < 250].sum(), 100 * p[f > 3000].sum(), 20 * np.log10(np.sqrt((x ** 2).mean()))))
