# THE UNFINISHED MADE AGAIN, A FILM OF HIS (tools/unfinished2_film.ts paints the pictures): his pictures laid on a stand-in of the
# quarry (its pale floor, its far wall behind where he sleeps), the Brawler before him for size, the screen kicked where the game
# kicks it; at the game's own size (a 1080p screen: one picture pixel to one of the screen's). Nothing of the game reads it.
#   python3 tools/unfinished2_film.py <out.mp4> <spec json>
#   spec: {"clips": [{"dir": ..., "from": 0, "to": n, "fps": 30, "loops": 1, "shift": [f, l]}], "kicks": [[t, strength]], "brawler": dir}
import json, math, os, subprocess, sys, tempfile
from PIL import Image, ImageDraw

GRID = math.sqrt(2 / 3)
W, H = 1920, 1080
OX, OY = 900, 720  # where the floor under his feet (as he sleeps) is on the screen

def scr(f, l, u):
    return (OX + GRID * (f + l), OY + GRID * 0.5 * (f - l) - u)

def backdrop():
    im = Image.new('RGB', (W, H), (150, 160, 110))
    dr = ImageDraw.Draw(im)
    cols = [(176, 168, 166), (166, 158, 156), (184, 176, 170), (158, 150, 154)]
    T = 39.191835884530846
    # (the quarry's floor, tile by tile, in front of the wall)
    for i in range(-2, 30):
        for j in range(-30, 30):
            f0, l0 = -44 + i * T, j * T
            pts = [scr(f0, l0, 0), scr(f0 + T, l0, 0), scr(f0 + T, l0 + T, 0), scr(f0, l0 + T, 0)]
            dr.polygon(pts, fill=cols[(i * 928371 + j * 37189 + (i * j) % 7) % 4])
    # (the far wall: pale cut stone, in courses, its top the hill's)
    top = 150
    face = [scr(-44, -900, 0), scr(-44, 900, 0), scr(-44, 900, top), scr(-44, -900, top)]
    dr.polygon(face, fill=(168, 158, 142))
    for k in range(1, 11):
        u = k * top / 11
        a, b = scr(-44, -900, u), scr(-44, 900, u)
        dr.line([a, b], fill=(140, 130, 116), width=2)
    for j in range(-40, 40):
        l = j * 22
        for k in range(11):
            u0, u1 = k * top / 11, (k + 1) * top / 11
            off = 11 if k % 2 else 0
            a, b = scr(-44, l + off, u0), scr(-44, l + off, u1)
            dr.line([a, b], fill=(150, 140, 126), width=1)
    hill = [scr(-44, -900, top), scr(-44, 900, top), scr(-400, 900, top), scr(-400, -900, top)]
    dr.polygon(hill, fill=(92, 110, 70))
    return im

def main():
    global OX, OY
    out, spec = sys.argv[1], json.loads(sys.argv[2])
    if spec.get('bg'):
        # (a picture of the game's own floor, the monsters put away: tools' --only=walls --at; where the floor under him is on it)
        OX, OY = spec['origin']
        bg = Image.open(spec['bg']).convert('RGBA')
    else:
        bg = backdrop().convert('RGBA')
    brawler = None
    if spec.get('brawler'):
        info = json.load(open(os.path.join(spec['brawler'], 'info.json')))
        b = Image.open(os.path.join(spec['brawler'], 'brawler_back.png')).convert('RGBA')
        a = info['brawler_back']
        x, y = scr(spec.get('hero', [190, 30])[0], spec.get('hero', [190, 30])[1], 0)
        brawler = (b, int(x - a['ax']), int(y - a['ay']))
    frames = []
    for c in spec['clips']:
        info = json.load(open(os.path.join(c['dir'], 'info.json')))
        for _ in range(c.get('loops', 1)):
            for i in range(c.get('from', 0), c.get('to', info['n'])):
                frames.append((os.path.join(c['dir'], '%03d.png' % i), info['ax'], info['ay'], c.get('shift', [0, 0]), c.get('fps', info['fps']), c.get('move', [0, 0]), c.get('caption', ''), i - c.get('from', 0)))
    tmp = tempfile.mkdtemp()
    t = 0.0
    n = 0
    kicks = spec.get('kicks', [])
    from PIL import ImageFont
    font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 34)
    for path, ax, ay, sh0, fps, mv, caption, fi in frames:
        # (a walk carried over the floor at its own pace)
        sh = [sh0[0] + mv[0] * fi / fps, sh0[1] + mv[1] * fi / fps]
        # each picture held for its own length at 30 frames a second
        hold = max(1, round(30 / fps))
        fig = Image.open(path).convert('RGBA')
        for _ in range(hold):
            im = bg.copy()
            # (his shadow, soft, under him)
            sx, sy = scr(sh[0], sh[1], 0)
            shd = Image.new('RGBA', (W, H), (0, 0, 0, 0))
            ImageDraw.Draw(shd).ellipse((sx - 95, sy - 30, sx + 95, sy + 30), fill=(20, 16, 30, 80))
            im.alpha_composite(shd)
            if brawler:
                im.alpha_composite(brawler[0], (brawler[1], brawler[2]))
            im.alpha_composite(fig, (int(round(sx - ax)), int(round(sy - ay))))
            # (the screen kicked: a shake dying away over a quarter second)
            k = 0.0
            for kt, ks in kicks:
                if 0 <= t - kt < 0.3:
                    k = max(k, ks * (1 - (t - kt) / 0.3))
            if k > 0:
                dx = int(round(math.sin(t * 91) * k * 2)) * 2
                dy = int(round(math.cos(t * 73) * k * 1.4)) * 2
                im = Image.new('RGBA', (W, H), (0, 0, 0, 255)).copy()
                base = bg.copy()
                base.alpha_composite(shd)
                if brawler:
                    base.alpha_composite(brawler[0], (brawler[1], brawler[2]))
                base.alpha_composite(fig, (int(round(sx - ax)), int(round(sy - ay))))
                im.paste(base, (dx, dy))
            if caption:
                d2 = ImageDraw.Draw(im)
                d2.text((42, 42), caption, font=font, fill=(10, 8, 16))
                d2.text((40, 40), caption, font=font, fill=(240, 236, 246))
            im.convert('RGB').save(os.path.join(tmp, '%05d.png' % n))
            n += 1
            t += 1 / 30
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '30', '-i', os.path.join(tmp, '%05d.png'), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', out], check=True)
    # (the frames gone once the film is made: two or three thousand pictures of a screen each)
    import shutil
    shutil.rmtree(tmp, ignore_errors=True)
    print(out, n, 'frames')

main()
