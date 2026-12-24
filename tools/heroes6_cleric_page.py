# THE CLERIC'S PAGES for the owner, and the line-up: python3 tools/heroes6_cleric_page.py <dir of game pictures> <dir with brawler, tinkerer> <scratch> <out>
# (the layers of her: tools/heroes6_cleric_layers.ts; the floors: pictures out of the game with nobody on them; the foes and the heroes: their baked files)
import json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont, ImageChops
PL, HD, SC, OUT = sys.argv[1:5]
LAY = SC + '/lay'; os.makedirs(LAY, exist_ok=True); os.makedirs(OUT, exist_ok=True)
F = '/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf'
def font(n, b=False): return ImageFont.truetype(F % ('-Bold' if b else ''), n)
PAPER, INK, HEAD, TEAL, GREY = (236, 234, 238), (28, 26, 44), (20, 116, 132), (20, 116, 132), (96, 94, 112)
_c = {}
def baked(path, place='dungeon'):
    if path in _c: return _c[path]
    d = json.load(open(path)); base = os.path.dirname(path); sh = {}
    def sheet(n):
        if n not in sh: sh[n] = Image.open(os.path.join(base, n)).convert('RGBA')
        return sh[n]
    if 'keys' in d:
        ki = max(range(len(d['keys'])), key=lambda i: (d['keys'][i]['place'] in (place, 'demon'), bool(d['keys'][i]['at'])))
        at = d['keys'][ki]['at']
    else: ki, at = 0, d['at']
    m = {(at[i], at[i+1], at[i+2]): ('f', at[i+3]) for i in range(0, len(at), 4)}
    for pi, p in enumerate(d.get('packs', [])):
        a = p['at']
        for i in range(0, len(a), 5):
            if a[i] == ki: m[(a[i+1], a[i+2], a[i+3])] = (pi, a[i+4])
    def get(side, li, fr):
        w, i = m[(side, li, fr)]
        if w == 'f': s, x, y, ww, h, part = d['frames'][i]; im = sheet(d['sheets'][s])
        else: x, y, ww, h, part = d['packs'][w]['frames'][i]; im = sheet(d['packs'][w]['sheet'])
        p = d['parts'][part]; k = p['density']; im = im.crop((x, y, x + ww, y + h))
        if 'inks' in d:
            # (one byte a dot: its colour is the list's)
            ink = d['inks']['low']; lut = [bytes.fromhex(v) for v in ink]; r = im.getchannel('R').tobytes(); im = Image.frombytes('RGBA', im.size, b''.join(lut[v] if v < len(lut) else bytes(4) for v in r))
        return im, round(p['ax'] * k), round(p['ay'] * k)
    _c[path] = get
    return get
MON = lambda n: baked(f'godot/assets/monsters/{n}.json')
# a foe: (kind, side, list, picture, x, y, options): x, y from her foot on the picture; up: how high he is thrown; rot: how far over; hit: he flashes; dark
def foe(c, ox, oy, f):
    k, side, li, fr, x, y = f[:6]; o = f[6] if len(f) > 6 else {}
    im, ax, ay = MON(k)(side, li, fr)
    d = Image.new('RGBA', c.size); ImageDraw.Draw(d).ellipse((ox + x - 15, oy + y - 6, ox + x + 15, oy + y + 6), fill=(6, 4, 18, 95 if not o.get('up') else 60)); c.alpha_composite(d)
    if o.get('rot'):
        big = Image.new('RGBA', (160, 160)); big.paste(im, (80 - ax, 80 - ay + 26)); im = big.rotate(-o['rot'], Image.NEAREST); ax, ay = 80, 80 + 26
    if o.get('hit'):
        w = Image.new('RGBA', im.size, (214, 255, 250, 0)); w.putalpha(im.getchannel('A')); im = Image.blend(im, w, o['hit'])
        im.putalpha(w.getchannel('A'))
    c.alpha_composite(im, (int(ox + x - ax), int(oy + y - ay - o.get('up', 0)))) if ox + x - ax >= 0 and oy + y - ay - o.get('up', 0) >= 0 else None
SPECS, SCENES = [], {}
def want(name, **s): SPECS.append(dict(name=name, **s)); return name
def light(c, x, y, r, k=1.0, col=(20, 74, 84)):
    # (her light on the floor, as the game lays a figure's)
    R = int(r * 2.1); g = Image.radial_gradient('L').resize((2 * R, R)); g = g.point(lambda v: int(max(0, 1 - v / 181) ** 1.5 * 255 * min(1, k)))
    l = Image.new('RGB', (2 * R, R), col); l = Image.composite(l, Image.new('RGB', l.size), g); box = (int(x - R), int(y - R / 2)); a = c.crop((*box, box[0] + 2 * R, box[1] + R)).convert('RGB')
    c.paste(ImageChops.add(a, l).convert('RGBA'), box)
def scene(bg, at, box, name, foes=(), glow=None):
    """bg: a game picture; at: where she stands on it; box: what is shown round her (l, t, r, b)"""
    c = Image.open(f'{PL}/{bg}').convert('RGBA'); pad = Image.new('RGBA', (c.width + 800, c.height + 800), (4, 4, 12, 255)); pad.paste(c, (400, 400)); c = pad
    ox, oy = at[0] + 400, at[1] + 400
    for g in glow or []: light(c, ox + g[0], oy + g[1], g[2], *(g[3:] or ()))
    if name:
        c.alpha_composite(Image.open(f'{LAY}/{name}_floor.png').convert('RGBA'), (ox - 320, oy - 270))
        sh = Image.new('RGBA', c.size); ImageDraw.Draw(sh).ellipse((ox - 20, oy - 8, ox + 22, oy + 9), fill=(6, 4, 18, 105)); c.alpha_composite(sh)
    mine = False
    for f in sorted(foes, key=lambda f: f[5] + (f[6].get('z', 0) if len(f) > 6 else 0)):
        if name and not mine and f[5] + (f[6].get('z', 0) if len(f) > 6 else 0) > 0: c.alpha_composite(Image.open(f'{LAY}/{name}.png').convert('RGBA'), (ox - 320, oy - 270)); mine = True
        foe(c, ox, oy, f)
    if name and not mine: c.alpha_composite(Image.open(f'{LAY}/{name}.png').convert('RGBA'), (ox - 320, oy - 270))
    return c.crop((ox + box[0], oy + box[1], ox + box[2], oy + box[3])).convert('RGB')
def times(im, k): return im.resize((im.width * k, im.height * k), Image.NEAREST)
_f = json.load(open('godot/assets/font/font.json'))
def pix(c, x, y, s, col, which='normal', k=2):
    # (the game's own letters)
    g, im = _f[which], Image.open(f'godot/assets/font/{which}.png').convert('RGBA')
    for ch in s:
        u, w, a = g['glyphs'].get(str(ord(ch)), g['glyphs']['63'])
        G = int(_f['grain']); q = im.crop((u * G, 0, (u + w) * G, im.height)); t = Image.new('RGBA', q.size, col + (0,)); t.putalpha(q.getchannel('A'))
        c.alpha_composite(t.resize((w * k, im.height * k // G), Image.NEAREST), (x, y)); x += (w + 1) * k
class Page:
    def __init__(s, w, h): s.im = Image.new('RGB', (w, h), PAPER); s.d = ImageDraw.Draw(s.im)
    def text(s, x, y, t, n=30, b=False, c=INK): s.d.text((x, y), t, font=font(n, b), fill=c); return x + s.d.textlength(t, font=font(n, b))
    def put(s, im, x, y): s.im.paste(im, (x, y)); return x + im.width
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'heroes6_cleric_page_what.py')).read())
