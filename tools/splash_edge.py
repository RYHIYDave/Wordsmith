"""THE SPLASH FILM'S EDGE, FRAME BY FRAME (splash.gd SPLASH_FROM_BOOT): the colour of the film's left edge (its leftmost 8 pixels,
the mean of its top, middle and bottom thirds) at each of its frames, read from the film itself with ffmpeg, written as a script of
constants beside it (godot/assets/splash/splash_edge.gd), so that the screen's margins round the film are what its own edge is.
  python3 tools/splash_edge.py   (again whenever hannar_manor_splash.ogv is made again)"""
import subprocess
FILM = 'godot/assets/splash/hannar_manor_splash.ogv'
OUT = 'godot/assets/splash/splash_edge.gd'
p = subprocess.run(['ffmpeg', '-v', 'error', '-i', FILM, '-vf', 'crop=8:1080:0:0,scale=1:3', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'],
                   capture_output=True, check=True).stdout
n = len(p) // 9
vals = []
for i in range(n):
    px = p[i * 9:(i + 1) * 9]
    vals += [round(sum(px[k::3]) / 3) for k in range(3)]
# (the frame from which the doorway's navy fills the frame for good: every frame after it dark at its edge; before it, through the
# flight through the doorway, the edge sweeps over the house's strokes and is no colour to follow)
lum = [0.3 * vals[i * 3] + 0.59 * vals[i * 3 + 1] + 0.11 * vals[i * 3 + 2] for i in range(n)]
navy_from = n
for i in range(n - 1, -1, -1):
    if lum[i] < 110:
        navy_from = i
    else:
        break
with open(OUT, 'w') as f:
    f.write('## THE SPLASH FILM\'S EDGE, FRAME BY FRAME (made by tools/splash_edge.py from hannar_manor_splash.ogv; not to be edited):\n')
    f.write('## r, g, b of its left edge at each frame, FPS a second. splash.gd SPLASH_FROM_BOOT colours the margins round the film with it.\n')
    f.write('extends RefCounted\n\nconst FPS := 30\nconst FRAMES := %d\n' % n)
    f.write('## (the frame from which the doorway\'s navy fills the frame for good; before it the margins are the cream)\nconst NAVY_FROM := %d\n' % navy_from)
    f.write('const RGB := [%s]\n' % ', '.join(str(v) for v in vals))
print(OUT, n, 'frames, the navy from', navy_from)
