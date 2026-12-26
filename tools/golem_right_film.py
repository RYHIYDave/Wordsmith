#!/usr/bin/env python3
"""HIS FILM out of check_golem_right.gd --part=film (its pictures, its sound, its log's CUT lines): tools/golem_right_film.py <frames dir> <log> <out.mp4> [crf]"""
import re, subprocess, sys
D, LOG, OUT, CRF = sys.argv[1], sys.argv[2], sys.argv[3], (sys.argv[4:] or ["24"])[0]
cuts = [(int(a) + 2, int(b) - 2) for a, b in re.findall(r"CUT \w+ (\d+) (\d+)", open(LOG).read())]
inp, f = [], []
for i, (a, b) in enumerate(cuts):
    n = str((b - a) / 30)
    inp += ["-framerate", "30", "-start_number", str(a), "-t", n, "-i", f"{D}/f%05d.jpg", "-ss", str(a / 30), "-t", n, "-i", f"{D}/s.avi"]
    f += [f"[{2*i}:v]crop=1266:584:0:0,setsar=1,format=yuv420p[v{i}]", f"[{2*i+1}:a]aresample=44100,aformat=channel_layouts=stereo[a{i}]"]
f.append("".join(f"[v{i}][a{i}]" for i in range(len(cuts))) + f"concat=n={len(cuts)}:v=1:a=1[v][a]")
subprocess.check_call(["ffmpeg", "-v", "error", "-y"] + inp + ["-filter_complex", ";".join(f), "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-crf", CRF, "-preset", "slow", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", OUT])
print(len(cuts), "cuts,", sum(b - a for a, b in cuts) / 30, "s")
