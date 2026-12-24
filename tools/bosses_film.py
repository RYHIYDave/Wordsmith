#!/usr/bin/env python3
"""The film of the bosses painted again: cut from one run a boss (check_anew.gd Rec, `--rec=1`: <runs>/<boss>/frames/NNNNN.jpg, its sound s.wav).
   tools/bosses_film.py <runs> <out.mp4>"""
import os, subprocess, sys, wave
CUT = [
    ('cantor', [(204, 345), (1041, 1158), (760, 808), (2005, 2093)]),
    ('crier', [(222, 350), (706, 850), (1768, 1866)]),
    ('ratking', [(446, 572), (618, 664), (731, 798), (850, 896), (1738, 1820)]),
    ('physician', [(188, 339), (388, 432), (536, 590), (832, 868), (1024, 1130)]),
    ('princess', [(186, 301), (346, 384), (1062, 1146), (1194, 1256), (1722, 1808)]),
    ('prince_s8', [(112, 268), (298, 340), (564, 606), (637, 686), (806, 932)]),
    ('gqueen', [(300, 416), (463, 502), (507, 610), (674, 712), (762, 876)]),
    ('gking', [(226, 360), (406, 484), (640, 712), (800, 955)]),
]
runs, out = sys.argv[1], sys.argv[2]
tmp = out + '.tmp'
sound = wave.open(tmp + '.wav', 'wb')
total = 0
with open(tmp + '.txt', 'w') as l:
    for boss, cuts in CUT:
        w = wave.open(f'{runs}/{boss}/s.wav', 'rb')
        if not total:
            sound.setparams(w.getparams())
        n0 = total
        for a, b in cuts:
            for f in range(a, b):
                l.write(f"file '{os.path.abspath(runs)}/{boss}/frames/{f:05d}.jpg'\nduration 0.0333333\n")
            rate = w.getframerate()
            w.setpos(a * rate // 30)
            d = w.readframes((b - a) * rate // 30)
            # (a hundredth of a second in and out at each cut, so that none clicks)
            import array
            s = array.array('h', d); k = rate // 100; c = w.getnchannels(); m = len(s) // c
            for i in range(min(k, m)):
                for j in range(c):
                    s[i * c + j] = s[i * c + j] * i // k
                    s[(m - 1 - i) * c + j] = s[(m - 1 - i) * c + j] * i // k
            sound.writeframes(s.tobytes())
            total += b - a
        print(f'{boss}: {n0 / 30:.1f} to {total / 30:.1f} s')
sound.close()
subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-r', '30', '-f', 'concat', '-safe', '0', '-i', tmp + '.txt', '-i', tmp + '.wav', '-r', '30', '-c:v', 'libx264', '-crf', '25',
                       '-preset', 'medium', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', out])
for e in ('.txt', '.wav'):
    os.remove(tmp + e)
