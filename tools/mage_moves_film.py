# THE MAGE'S NEW MOVES IN MOTION: laid over the new floor 1 as her page is (tools/mage_moves_page.py), 30 pictures a second, the true speed, then the three waves
# once more at a third of it. Not the running game.     python3 tools/mage_moves_film.py <scratch> <out.mp4>
import os, subprocess, sys
from concurrent.futures import ProcessPoolExecutor
sys.argv = [sys.argv[0], sys.argv[1], '/tmp', sys.argv[2]]
import importlib.util
import numpy as np
sp = importlib.util.spec_from_file_location('page', os.path.join(os.path.dirname(__file__), 'mage_moves_page.py')); P = importlib.util.module_from_spec(sp); sp.loader.exec_module(P)
# (the hall without the hero who was photographed in it)
a = np.asarray(P.PLATES[1]).copy(); a[256:334, 626:664] = a[334:412, 690:728]; P.PLATES[1] = P.Image.fromarray(a)
OUT = sys.argv[3]; math = P.math; TILE = 32 * math.sqrt(2)
WAY = {'side': 0.0, 'front': math.atan2(0.447, 0.894)}; UNIT = {'side': (1.0, 0.0), 'front': (0.7071, 0.3536)}   # (a tile of floor, in 45.25 dots, on the screen)
def on(x, y, side, dots): u = UNIT[side]; return x + u[0] * dots, y + u[1] * dots
FRAMES = []   # (caption, her: (picture, x, y), wave fronts, beam or None, orb or None, foes)
def add(cap, pic, x, y, side, waves=(), beam=0.0, orb=None, foes=(), seed=0): FRAMES.append((cap, pic, x, y, side, tuple(waves), beam, orb, tuple(foes), seed))
def draw(q):
    n, (cap, pic, x, y, side, waves, beam, orb, foes, seed) = q; s = P.Scene(1266, 584, 2, (633, 222), 1)
    for wx, wy, k in waves: s.light(wx, wy, 60, 0.45 * k)
    hx, hy = P.head(pic, x, y)
    if beam:
        far = 8 * TILE * min(1, beam); L = math.hypot(*UNIT[side]) ; ex, ey = on(x, y, side, far); fx, fy = on(x, y, side, 40); P.trench(s, fx, fy + 1, ex, ey + 1, 21 + n // 3, 1.0); P.beamlight(s, hx, y, ex, ey, 54, 0.6)
    s.her(pic, x, y, glow=1.7 if beam else 1.0)
    for k, sd, li, fr, a, b, hit, lift, turn in foes: s.foe(k, sd, li, fr, a, b, hit=hit, lift=lift, turn=turn, z=4)
    for i, (wx, wy, k) in enumerate(waves): f = P.Fx(s, seed + n // 2); f.wave(wx, wy, WAY[side], 26 + 14 * min(1, k * 2), 28 * k + 3, 60 * k); f.lay(wy + 4)
    if beam: f = P.Fx(s, 100 + n // 2); f.beam(hx + 4, hy, ex, ey + hy - y, 1.25); f.lay(y + 1 if side == 'side' else y + 40)
    if beam:
        f = P.Fx(s, 300 + n // 2)
        for k, sd, li, fr, a, b, hit, lift, turn in foes:
            if hit: f.strike(a + 6, b - 34 - lift * 0.5, WAY[side], 0.9)
        f.lay(400)
    if orb: s.ring(orb[0], orb[1], 20 + 66 * (orb[2] % 14) / 14, seed + orb[2] // 14, 5); f = P.Fx(s, 7 + orb[2] // 3); f.orb(orb[0], orb[1] - 32 + 1.5 * math.sin(orb[2] * 0.3), 13); f.lay(orb[1])
    im = s.done(); d = P.ImageDraw.Draw(im); d.text((20, 14), cap, font=P.FN(30), fill=(12, 10, 40), stroke_width=4, stroke_fill=(12, 10, 40)); d.text((20, 14), cap, font=P.FN(30), fill=(236, 246, 255))
    im.save(f'{P.S}/film/{n:04d}.png')
def waves(side, slow=1, cap=''):
    X, Y = (150, 220) if side == 'side' else (150, 130); live = []
    for mv, last in (('wave1', 13), ('wave2', 13), ('wave3', 26)):
        for i in range(last + 1):
            if i == 5: h = P.head(f'{mv}_{side}_5', X, Y); live.append([*on(X, Y, side, 78), 1.0])
            for k in range(slow):
                add(cap, f'{mv}_{side}_{i}', X, Y, side, [tuple(w) for w in live], seed=5)
                for w in live: w[0], w[1] = on(w[0], w[1], side, 9 * TILE / 30 / slow); w[2] -= 1 / 20 / slow
                live = [w for w in live if w[2] > 0.12]
def rest(cap, side, x, y, n): [add(cap, f'wave1_{side}_0', x, y, side) for _ in range(n)]
for side in ('side', 'front'):
    X, Y = (150, 220) if side == 'side' else (150, 130)
    rest('TAP: the three waves', side, X, Y, 8); waves(side, 1, 'TAP: the three waves'); rest('TAP: the three waves', side, X, Y, 4); waves(side, 1, 'TAP: the three waves'); rest('TAP: the three waves', side, X, Y, 8)
rest('HOLD: the orb', 'side', 150, 220, 8)
for i in range(74): ox, oy = 150 + min(1, max(0, i - 8) / 6) * 200, 220; add('HOLD: the orb', f'orb_side_{min(29, i)}', 150, 220, 'side', orb=(ox, oy, i) if i > 8 else None)
for side, X, Y in (('side', 80, 220), ('front', 100, 100), ('side', 80, 220), ('front', 100, 100)):
    rest('SWIPE: the roll', side, X, Y, 10)
    for i in range(13): a, b = on(X, Y, side, 3 * TILE * min(1, i / 9)); add('SWIPE: the roll', f'roll_{side}_{i}', a, b, side)
    rest('SWIPE: the roll', side, a, b, 12)
for side, X, Y in (('side', 110, 210), ('front', 90, 92)):
    c = 'SWIPE AND HOLD: the beam'; rest(c, side, X, Y, 10); [add(c, f'big_in_{side}_{i}', X, Y, side) for i in range(10)]
    line = [(k, sd, on(X, Y, side, d)) for k, sd, d in (('skeleton', 2 if side == 'side' else 0, 170 if side == 'side' else 220), ('dagger', 2 if side == 'side' else 0, 235 if side == 'side' else 275), ('cultist', 2 if side == 'side' else 0, 300 if side == 'side' else 330))]
    def foes(t): return [(k, sd, 0, t // 3, a, b, False, 0, 0) if t < 4 + j * 3 else (k, sd, 3, 2 + t % 3, a + (t % 2) * 1.5, b, True, 3 + 2 * (t % 3), -10 - 4 * (t % 2)) if t < 40 + j * 14 else (k, sd, 3, min(16, 5 + (t - 40 - j * 14) // 2), a, b, False, max(0, 14 - (t - 40 - j * 14)), 0) for j, (k, sd, (a, b)) in enumerate(line) if t < 80 + j * 14]
    if side == 'side': [add(c, f'big_on_side_{i * 2 // 3}', X, Y, side, beam=0.4 + i / 20, foes=foes(i)) for i in range(90)]; last = (X, Y)
    else:
        for i in range(90): a, b = on(X, Y, side, 4.6 * 0.7 * TILE / 30 * max(0, min(i, 72) - 24) * 0.6); add(c, f'big_on_front_{i * 2 // 3}' if i < 24 else f'big_walk_front_{(i - 24) % 24}' if i < 72 else f'big_on_front_{i * 2 // 3 - 32}', a, b, side, beam=0.4 + i / 20, foes=foes(i))
        last = (a, b)
    [add(c, f'big_end_{side}_{min(20, i)}', *last, side) for i in range(30)]
rest('HER FALL: the staff goes out first', 'front', 160, 130, 6)
for i in range(84): add('HER FALL: the staff goes out first', f'fall_front_{min(40, i * 2 // 3)}', 160, 130, 'front')
waves('side', 3, 'The three waves, at a third of the speed')
if __name__ == '__main__':
    os.makedirs(f'{P.S}/film', exist_ok=True); [os.remove(f'{P.S}/film/{f}') for f in os.listdir(f'{P.S}/film')]
    with ProcessPoolExecutor(4) as ex: list(ex.map(draw, enumerate(FRAMES), chunksize=8))
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '30', '-i', f'{P.S}/film/%04d.png', '-c:v', 'libx264', '-crf', '19', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', OUT], check=True); print(len(FRAMES), 'pictures', OUT, os.path.getsize(OUT) // 1024, 'KB')
