# SHE BESIDE THE FIVE HEROES MADE BEFORE HER: each as the game draws him (tools/necro_new_b_film.sh <dir> floor16 --part=family: a dot a point), five times enlarged, their feet on one line;
# from in front, from behind, and small, as large as on the phone.
#   python3 tools/necro_new_b_lineup.py <dir with <who>_front.png and <who>_back.png> <out.jpg>
import sys
from PIL import Image

HER, OUT = sys.argv[1], sys.argv[2]
ROW = ['cannoneer', 'gladiator', 'cleric', 'necromancer', 'assassin', 'spellslinger']
GROUND, TIMES, GAP = (0x64, 0x5A, 0x60), 5, 9


def figure(who, side):
    """he alone: what touches the middle column of the stage, and what hangs together with it"""
    im = Image.open(f'{HER}/{who}_{side}.png').convert('RGBA')
    a = im.getchannel('A').point(lambda v: 255 if v > 60 else 0)
    # (columns that have anything, from the middle outward, a gap of three dots let through)
    full = [a.crop((x, 0, x + 1, im.height)).getbbox() is not None for x in range(im.width)]
    l = r = im.width // 2
    while l > 0 and any(full[max(0, l - 3):l]):
        l -= 1
    while r < im.width - 1 and any(full[r + 1:r + 4]):
        r += 1
    b = a.crop((l, 0, r + 1, im.height)).getbbox()
    # (the shade on the floor round his feet is not he)
    im.putalpha(im.getchannel('A').point(lambda v: v if v > 60 else 0))
    return im.crop((l + b[0], 0, l + b[2], im.height)), b[1], b[3]


def times(im, k):
    return im.resize((im.width * k, im.height * k), Image.NEAREST)


rows = []
for side in ('front', 'back'):
    figs = [figure(w, side) for w in ROW]
    top, foot = min(f[1] for f in figs), max(f[2] for f in figs)
    print(side, {w: f'{f[2] - f[1]} dots high' for w, f in zip(ROW, figs)})
    rows.append(([f[0].crop((0, top, f[0].width, foot)) for f in figs], foot - top))
wide = max(sum(f.width for f in fs) + GAP * (len(fs) + 1) for fs, _ in rows)
big = Image.new('RGBA', (wide, sum(h for _, h in rows) + 3 * GAP), GROUND + (255,))
y = GAP
for fs, h in rows:
    x = (wide - sum(f.width for f in fs) - GAP * (len(fs) - 1)) // 2
    for f in fs:
        big.alpha_composite(f, (x, y))
        x += f.width + GAP
    y += h + GAP
# (and as large as on a phone 2532 points wide: a dot two points)
big = times(big, TIMES)
small = Image.new('RGBA', (big.width // 2, max(h for _, h in rows) + GAP), GROUND + (255,))
x = GAP * 2
for fs, h in rows:
    for f in fs:
        small.alpha_composite(f, (x, small.height - GAP - h))
        x += f.width + 4
    x += GAP * 4
out = Image.new('RGB', (big.width, big.height + small.height * 2), GROUND)
out.paste(big.convert('RGB'), (0, 0))
out.paste(times(small, 2).convert('RGB'), (0, big.height))
out.save(OUT, quality=94, subsampling=0)
print(out.size)
