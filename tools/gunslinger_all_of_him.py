# THE GUNSLINGER, ALL OF HIM: the page of eight moves, him over two other heroes in the same moment, and the strip of the film.
#   python3 tools/gunslinger_all_of_him.py page <out.png>               out of the baked files alone, as the game shows them: four times enlarged, from the front and from behind
#   python3 tools/gunslinger_all_of_him.py strip <film.mp4> <out.jpg>   twelve moments of tools/gunslinger_paint_film.sh's film, dot for dot, he in the middle of each
import json, subprocess, sys, tempfile
import numpy as np
from PIL import Image, ImageDraw, ImageFont
D = 'godot/assets/heroes/'
FONT = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)

class Hero:
    """A hero's baked lists: pic(side, list, picture) is the picture cut out, and where his own point is in it."""
    def __init__(s, name):
        s.j = j = json.load(open(f'{D}{name}.json')); s.at = {}; s.sheets = {}
        k = j['keys'][0].get('at', [])
        for i in range(0, len(k), 4): s.at[tuple(k[i:i + 3])] = (j['sheets'][j['frames'][k[i + 3]][0]], j['frames'][k[i + 3]][1:])
        for p in j.get('packs', []):
            for i in range(0, len(p['at']), 5):
                if p['at'][i] == 0: s.at.setdefault(tuple(p['at'][i + 1:i + 4]), (p['sheet'], p['frames'][p['at'][i + 4]]))
        if 'inks' in j: ink = [tuple(int((c.lstrip('#') + 'ff')[q:q + 2], 16) for q in (0, 2, 4, 6)) for c in j['inks']]
        else:
            ink = [tuple(int(v) for v in t) for t in np.array(Image.open(f"{D}{j['group']}-inks.png").convert('RGBA'))[0]]
            for ch in ([j['worn']['inks'][0]] if 'worn' in j else []) + ([j['looks']['plain']['inks']] if 'looks' in j else []):
                for n, c in ch.items(): ink[int(n)] = tuple(int(c[q:q + 2], 16) for q in (1, 3, 5)) + (ink[int(n)][3],)
        s.lut = np.zeros((256, 4), np.uint8); s.lut[:len(ink)] = ink; s.lut[0] = 0
    def pic(s, side, l, i):
        sheet, f = s.at[(side, s.j['names'][l], i)]
        if sheet not in s.sheets: s.sheets[sheet] = np.array(Image.open(D + sheet))
        x, y, w, h = f[:4]; a = s.lut[s.sheets[sheet][y:y + h, x:x + w]]; p = s.j['parts'][f[4]] if len(f) > 4 else None; dn = p.get('density', 1) if p else 1
        return Image.fromarray(a), round(p['ax'] * dn) if p else w // 2, round(p['ay'] * dn) if p else h

def page(out):
    HIM, OTHERS = Hero('spellslinger_anew'), [('THE CANNONEER', Hero('cannoneer_anew')), ('THE ASSASSIN', Hero('assassin_anew'))]
    # (the move; his picture from the front and from behind; the Cannoneer's; the Assassin's)
    M = [('STANDS', ('stand', 0, 0), ('stand', 0), ('stand', 0)), ('RUNS', ('run', 4, 4), ('run', 5), ('run', 5)), ('SHOOTS', ('tap1', 10, 10), ('tap1', 9), ('tap1', 5)), ('HOLDS: THE FAN', ('hold_on', 1, 1), ('hold', 14), ('hold_end', 4)),
         ('ROLLS', ('roll', 3, 3), ('roll', 3), ('roll', 3)), ('THE DANCE', ('big_on', 20, 2), ('big_go', 4), ('big_go', 3)), ('IS STRUCK', ('struck_f', 3, 3), ('struck_f', 3), ('struck_f', 3)), ('FALLS', ('fall', 40, 40), ('fall', 30), ('fall', 20))]
    K, GAP, FOOT, HEAD, SIDE = 4, 7, 4, 46, 58
    rows = []
    for side in (0, 1):
        rows.append(('THE GUNSLINGER', [HIM.pic(side, m[1][0], m[1][1 + side]) for m in M]))
        for n, (name, h) in enumerate(OTHERS): rows.append((name, [h.pic(side, *m[2 + n]) for m in M]))
    # (each picture cut to what is painted in it; a row stands on one line: each hero's own point)
    cut = lambda q: (lambda b: (q[0].crop(b), q[2] - b[1]))(q[0].getbbox())
    rows = [(n, [cut(q) for q in r]) for n, r in rows]
    wide = [max(r[c][0].width for _, r in rows) + GAP for c in range(len(M))]; up = [max(y for _, y in r) for _, r in rows]; down = [max(i.height - y for i, y in r) for _, r in rows]
    P = Image.new('RGBA', (SIDE + sum(wide) * K, HEAD + sum((u + d + FOOT) * K for u, d in zip(up, down)) + HEAD), (0x64, 0x5a, 0x60, 255)); d = ImageDraw.Draw(P); y = 0
    for n, ((name, r), u, dn) in enumerate(zip(rows, up, down)):
        if n % 3 == 0:
            d.rectangle((0, y, P.width, y + HEAD - 6), fill=(0x2a, 0x28, 0x30, 255)); x = SIDE
            for (what, *_), w in zip(M, wide): d.text((x + w * K / 2, y + 20), what, font=FONT(23), fill=(255, 255, 255, 255), anchor='mm'); x += w * K
            y += HEAD
        t = Image.new('RGBA', ((u + dn) * K, 40)); ImageDraw.Draw(t).text((t.width / 2, 20), name, font=FONT(22), fill=(255, 255, 255, 255), anchor='mm'); t = t.rotate(90, expand=True); P.alpha_composite(t, (10, y)); x = SIDE
        for (i, a), w in zip(r, wide): P.alpha_composite(i.resize((i.width * K, i.height * K), 0), (x + (w - i.width) // 2 * K, y + (u - a) * K)); x += w * K
        y += (u + dn + FOOT) * K
    P.convert('RGB').save(out, optimize=True); print(out, P.size)

def strip(film, out):
    T = [(0.50, 'he comes in (near)'), (4.17, 'a tap, on the move'), (7.27, 'reloaded on the run: the ring'), (8.20, 'THE FAN, at the giant'), (9.07, 'the roll'), (9.87, 'THE DANCE, one second'), (13.12, 'taps again, the other way'),
         (15.30, 'THE DANCE, two seconds'), (15.80, 'and on'), (18.53, 'THE DANCE, whole: three seconds'), (20.13, 'and on'), (22.07, 'the last of them: he faces us')]
    if len(sys.argv) > 4: T = [(float(q), w) for q, (_, w) in zip(sys.argv[4].split(','), T)]
    W, H, C, G = 633, 400, 3, 6; P = Image.new('RGB', (C * W + (C - 1) * G, len(T) // C * (H + 30 + G)), (0x1a, 0x18, 0x20)); d = ImageDraw.Draw(P)
    for n, (t, what) in enumerate(T):
        with tempfile.NamedTemporaryFile(suffix='.png') as f:
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{t:.3f}', '-i', film, '-frames:v', '1', f.name], check=True); i = Image.open(f.name).convert('RGB')
        x, y = (n % C) * (W + G), (n // C) * (H + 30 + G); P.paste(i.crop((633 - W // 2, 88, 633 - W // 2 + W, 88 + H)), (x, y + 30)); d.text((x + 6, y + 15), f'{t:.1f} s   {what}', font=FONT(17), fill=(255, 255, 255), anchor='lm')
    P.save(out, quality=93, subsampling=0); print(out, P.size)

if sys.argv[1] == 'page': page(sys.argv[2])
else: strip(sys.argv[2], sys.argv[3])
