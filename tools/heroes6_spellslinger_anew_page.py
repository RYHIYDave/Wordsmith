# THE GUNSLINGER IN THE PAINT OF THE OTHER FOUR, the pages: he alone, cut out; his four sides; before and after; in the row, from three sides; the numbers.
#   python3 tools/heroes6_spellslinger_anew_page.py <the folder tools/heroes6_spellslinger_anew.ts wrote> <out dir>
# THE NUMBERS are counted as the brief counted them: whole dots only (his faint edge left out), a patch is dots of one colour that touch side by side. The four are read out of their baked sheets,
# as the game shows them (standing, picture 0; side 0 is the front, 1 the back, 2 straight ahead). Counted: front and back.
import json, sys
import numpy as np
from PIL import Image
D = 'godot/assets/heroes/'
FOUR = [('Cannoneer', 'cannoneer_anew'), ('Gladiator', 'gladiator_anew'), ('Cleric', 'cleric_anew'), ('Assassin', 'assassin_anew')]
src, out = sys.argv[1], sys.argv[2]

def baked(name, side):
    """A hero's first standing picture from a side, out of his baked files: one byte a dot, its colour in his list of inks."""
    d = json.load(open(f'{D}{name}.json')); li = d['names']['stand']; at = d['keys'][0]['at']; fr = None
    for i in range(0, len(at), 4):
        if at[i:i + 3] == [side, li, 0]: s, *fr = d['frames'][at[i + 3]]; sheet = d['sheets'][s]
    if fr is None:
        for p in d['packs']:
            for i in range(0, len(p['at']), 5):
                if p['at'][i:i + 4] == [0, side, li, 0]: fr = p['frames'][p['at'][i + 4]]; sheet = p['sheet']
    if 'inks' in d: inks = [tuple(int(c.lstrip('#')[j:j + 2] or 'ff', 16) for j in (0, 2, 4, 6)) for c in d['inks']]
    else:
        inks = [tuple(int(v) for v in t) for t in np.array(Image.open(f"{D}{d['group']}-inks.png").convert('RGBA'))[0]]
        for ch in (d['worn']['inks'][0], d['looks']['plain']['inks']):
            for k, c in ch.items(): inks[int(k)] = tuple(int(c[j:j + 2], 16) for j in (1, 3, 5)) + (inks[int(k)][3],)
    x, y, w, h = fr[:4]; a = np.array(Image.open(D + sheet))[y:y + h, x:x + w]; lut = np.zeros((256, 4), np.uint8); lut[:len(inks)] = inks; lut[0] = 0
    return lut[a]

def count(a):
    on = a[..., 3] == 255; key = (a[..., 0].astype(int) << 16) | (a[..., 1].astype(int) << 8) | a[..., 2]; h, w = on.shape; seen = ~on; sizes = []
    for y in range(h):
        for x in range(w):
            if seen[y, x]: continue
            q = [(y, x)]; seen[y, x] = True; n = 0
            while q:
                r, c = q.pop(); n += 1
                for u, v in ((r, c + 1), (r + 1, c), (r, c - 1), (r - 1, c)):
                    if 0 <= u < h and 0 <= v < w and not seen[u, v] and key[u, v] == key[r, c]: seen[u, v] = True; q.append((u, v))
            sizes.append(n)
    s = np.array(sizes); H = on[:, 1:] & on[:, :-1]; V = on[1:] & on[:-1]
    return on.sum() / len(s), 100 * s[s >= 12].sum() / on.sum(), 100 * (((key[:, 1:] != key[:, :-1]) & H).sum() + ((key[1:] != key[:-1]) & V).sum()) / (H.sum() + V.sum()), int((s == 1).sum())

def edge(a, b):
    """How his outline differs: dots of one that are not of the other, and how far the furthest of them is from it."""
    def far(p, q): q = np.argwhere(q); return max([0.0] + [float(np.sqrt(((q - r) ** 2).sum(1).min())) for r in np.argwhere(p)])
    A, B = a[..., 3] == 255, b[..., 3] == 255
    return int((A | B).sum()), int((B & ~A).sum()), far(B & ~A, A), int((A & ~B).sum()), far(A & ~B, B)

pic = lambda f: Image.open(f).convert('RGBA')
cut = lambda i: i.crop(i.getbbox())
was, now = ({s: pic(f'{src}/{w}_{s}.png') for s in ('front', 'back', 'toward', 'side')} for w in ('was', 'now'))
for s, i in now.items(): cut(i).save(f'{out}/{s}.png')

def page(rows, k, bg, f, gap, foot=3):
    """Rows of cut-out pictures, `k` times enlarged, all of a row standing on one line."""
    wide = [max(r[c].width for r in rows) + gap for c in range(len(rows[0]))]; tall = [max(i.height for i in r) + 2 * foot for r in rows]
    P = Image.new('RGBA', (sum(wide) * k, sum(tall) * k), bg + (255,)); y = 0
    for r, h in zip(rows, tall):
        x = 0
        for i, w in zip(r, wide): P.alpha_composite(i.resize((i.width * k, i.height * k), 0), ((x + (w - i.width) // 2) * k, (y + h - foot - i.height) * k)); x += w
        y += h
    P.convert('RGB').save(f, quality=95, subsampling=0); print(f, P.size)

page([[cut(was[s]), cut(now[s])] for s in ('front', 'back')], 8, (0x2a, 0x28, 0x30), f'{out}/before_and_after.jpg', 12)
page([[cut(now[s]) for s in ('front', 'back', 'toward', 'side')]], 7, (0x64, 0x5a, 0x60), f'{out}/four.jpg', 10, 4)
four = [[Image.fromarray(baked(n, s)) for _, n in FOUR] for s in (0, 1, 2)]
page([[cut(i) for i in four[n]] + [cut(now[s])] for n, s in enumerate(('front', 'back', 'toward'))], 6, (0x64, 0x5a, 0x60), f'{out}/in_the_row.jpg', 9)

rows = [(n, count(np.array(four[0][i])), count(np.array(four[1][i]))) for i, (n, _) in enumerate(FOUR)]
rows += [(n, count(np.array(d['front'])), count(np.array(d['back']))) for n, d in (('Gunslinger, as he was', was), ('GUNSLINGER, NOW', now))]
T = ['Standing, front and back (side 0 and side 1). Whole dots only; a patch is dots of one colour that touch side by side.', '',
     '| | dots of one colour lying together, on average | lie in patches of 12 dots and more | neighbours of another colour | single dots |', '|---|---|---|---|---|']
T += [f'| {n} | {a[0]:.1f} / {b[0]:.1f} | {a[1]:.0f} / {b[1]:.0f} % | {a[2]:.0f} / {b[2]:.0f} % | {a[3]} / {b[3]} |' for n, a, b in rows]
T += ['', 'His outline now against his outline before, whole dots (the old one had a dark line right round him, the four and he now have it only on the side away from the light):', '',
      '| side | dots in either | only now | the furthest of them | only before | the furthest of them | height before | height now |', '|---|---|---|---|---|---|---|---|']
for s in ('front', 'back', 'toward', 'side'):
    e = edge(np.array(was[s]), np.array(now[s])); T.append(f'| {s} | {e[0]} | {e[1]} | {e[2]:.1f} | {e[3]} | {e[4]:.1f} | {cut(was[s]).height} | {cut(now[s]).height} |')
open(f'{out}/numbers.txt', 'w').write('\n'.join(T) + '\n'); print('\n'.join(T))
