#!/usr/bin/env python3
"""THE RANGER AND THE MAGE IN THE PAINT OF THE OTHER TEN, on one page: all twelve in a row four times enlarged, once with the two as they are now and once with the two new ones; each of the two from four
sides, five times, now beside new; the counts (docs/audit/2026-12-25/tools/patches.py's: how many dots of one colour lie together, the share in patches of 12 and more, the neighbours of another colour).
    python3 tools/ranger_mage_page.py <folder of the stills> <page.png> [--assassin <folder>] [--necromancer <folder>] [--out <counts.txt>]
The stills are tools/ranger_mage_calm.ts's: ranger and mage, each now, new, nowbare and bare, and the Warrior's scarf. The other ten are cut 1:1 out of the game's own files; the two folders hold another
branch's `assassin_anew` and `necromancer_anew` (json and png), where they are newer than the ones here."""
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
H = os.path.join(ROOT, 'godot/assets/heroes/')
GROUND = (0x46, 0x49, 0x52)
SIDES = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side']
SEEN = {'frontL': 'front left', 'front': 'front right', 'backL': 'back left', 'side': 'side', 'toward': 'straight on', 'sideL': 'other side', 'back': 'back right', 'away': 'from behind'}


def rgba(s):
    s = s.lstrip('#') + 'ff'
    return [int(s[i:i + 2], 16) for i in (0, 2, 4, 6)]


def stand(folder, name, side='frontL', place='dungeon'):
    """A baked hero as he stands, 1:1, in his colours, and what the bake says of that picture."""
    j = json.load(open(f'{folder}{name}.json'))
    k = next((i for i, q in enumerate(j['keys']) if q['place'] == place), 0)
    li = j['names'].get('stand', 0) if isinstance(j.get('names'), dict) else 0
    want, found = (SIDES.index(side), li, 0), None
    at = j['keys'][k].get('at') or []
    for i in range(0, len(at), 4):
        if tuple(at[i:i + 3]) == want:
            f = j['frames'][at[i + 3]]
            found = (j['sheets'][f[0]], f[1:])
    for p in j.get('packs', []) if not found else []:
        for i in range(0, len(p['at']), 5):
            if p['at'][i] in (0, k) and tuple(p['at'][i + 1:i + 4]) == want:
                found = (p['sheet'], p['frames'][p['at'][i + 4]])
    sheet, f = found
    im = Image.open(folder + sheet)
    x, y, w, h = f[:4]
    part = j['parts'][f[4]] if len(f) > 4 and j.get('parts') else {}
    inks, table = j.get('inks'), None
    if isinstance(inks, dict):
        inks = inks['low']
    if inks:
        table = [rgba(c) for c in inks]
    elif os.path.exists(f"{folder}{j['group']}-inks.png"):
        table = [list(map(int, c)) for c in np.array(Image.open(f"{folder}{j['group']}-inks.png").convert('RGBA'))[0]]
    a = np.array(im)
    if table and im.mode != 'P':
        lut = np.zeros((256, 4), np.uint8)
        lut[:len(table)] = table
        lut[0] = 0
        if a.ndim == 2:
            return Image.fromarray(lut[a[y:y + h, x:x + w]]), part
        cut = a[y:y + h, x:x + w]
        out = lut[cut[..., 0]]
        if cut.shape[2] in (2, 4):
            out[..., 3] = cut[..., -1]
        return Image.fromarray(out), part
    return im.convert('RGBA').crop((x, y, x + w, y + h)), part


def cut(im):
    return im.crop(im.getbbox())


def counted(im):
    """patches.py's three numbers."""
    a = np.array(im).astype(np.int64)
    on = a[..., 3] >= 200
    c = np.where(on, (a[..., 0] << 24) | (a[..., 1] << 16) | (a[..., 2] << 8) | a[..., 3], -1)
    h, w = c.shape
    tot = edges = 0
    for p, q, o in ((c[:, :-1], c[:, 1:], on[:, :-1] & on[:, 1:]), (c[:-1], c[1:], on[:-1] & on[1:])):
        tot += int(o.sum())
        edges += int(((p != q) & o).sum())
    seen, sizes = ~on, []
    for y in range(h):
        for x in range(w):
            if seen[y, x]:
                continue
            todo, n = [(y, x)], 0
            seen[y, x] = True
            while todo:
                j, i = todo.pop()
                n += 1
                for J, I in ((j + 1, i), (j - 1, i), (j, i + 1), (j, i - 1)):
                    if 0 <= J < h and 0 <= I < w and not seen[J, I] and c[J, I] == c[y, x]:
                        seen[J, I] = True
                        todo.append((J, I))
            sizes.append(n)
    n = sum(sizes)
    return n / len(sizes), 100 * sum(s for s in sizes if s >= 12) / n, 100 * edges / tot


def main():
    args = sys.argv[1:]
    more = {args[i][2:]: args[i + 1] for i in range(len(args) - 1) if args[i].startswith('--')}
    stills, page = args[0].rstrip('/') + '/', args[1]
    own = lambda who, how, side: Image.open(f'{stills}{who}_{how}_{side}.png').convert('RGBA')
    folder = lambda k: more[k].rstrip('/') + '/' if k in more else H

    # ---- the other ten ----
    warrior, p = stand(H, 'warrior-anew')
    whole = Image.new('RGBA', (192, 152))
    whole.alpha_composite(Image.open(stills + 'scarf_behind.png').convert('RGBA'))
    whole.alpha_composite(warrior, (round(96 - p['ax'] * 2), round(112 - p['ay'] * 2)))
    whole.alpha_composite(Image.open(stills + 'scarf_over.png').convert('RGBA'))
    ten = {
        'Warrior': whole,
        'Cannoneer': stand(H, 'cannoneer_anew')[0],
        'Cleric': stand(H, 'cleric_anew')[0],
        'Brawler': stand(os.path.join(ROOT, 'godot/assets/brawler_anew/'), 'brawler')[0],
        'Gladiator': stand(H, 'gladiator_anew')[0],
        'Assassin': stand(folder('assassin'), 'assassin_anew')[0],
        'Gunslinger': stand(H, 'spellslinger_anew')[0],
        'Tinkerer': stand(os.path.join(ROOT, 'godot/assets/heroes_anew/'), 'tinkerer')[0],
        'Necromancer': stand(folder('necromancer'), 'necromancer_anew')[0],
        'Demon': stand(H, 'demon-anew', place='demon')[0],
    }
    order = ['Warrior', 'Cannoneer', 'RANGER', 'Cleric', 'Brawler', 'Gladiator', 'Assassin', 'MAGE', 'Gunslinger', 'Tinkerer', 'Necromancer', 'Demon']
    font = lambda n, bold=True: ImageFont.truetype(f"/usr/share/fonts/truetype/dejavu/DejaVuSans{'-Bold' if bold else ''}.ttf", n)

    def row(how):
        return [(n, cut(ten[n] if n in ten else own(n.lower(), how, 'frontL'))) for n in order]

    def four(who):
        return [(SEEN[s], cut(own(who, 'now', s)), cut(own(who, 'new', s))) for s in ('frontL', 'front', 'backL', 'side')]

    rows, sets, GAP = [row('now'), row('new')], [four('ranger'), four('mage')], 11
    M = 56
    wide = max(sum(i.width * 4 + GAP * 4 for _, i in r) for r in rows)
    wide = max([wide] + [sum((a.width + b.width) * 5 + 150 for _, a, b in s) for s in sets]) + 2 * M
    img = Image.new('RGB', (wide, 6000), GROUND)
    d = ImageDraw.Draw(img)
    y = M

    def put(im, x, foot, k):
        big = im.resize((im.width * k, im.height * k), Image.NEAREST)
        img.paste(big, (x, foot - big.height), big)

    for title, r in zip(('NOW: the Ranger and the Mage as they are in the game today', 'NEW: the same two, painted like the other ten'), rows):
        d.text((M, y), title, font=font(44), fill=(255, 255, 255))
        tall = max(i.height for _, i in r) * 4
        foot = y + tall + 10
        x, room = M, (wide - 2 * M - sum(i.width * 4 for _, i in r)) // (len(r) - 1)
        for n, i in r:
            put(i, x, foot, 4)
            two = n.isupper()
            d.text((x + i.width * 2, foot + 14), n.capitalize(), font=font(28), fill=(255, 224, 150) if two else (214, 216, 222), anchor='ma')
            x += i.width * 4 + room
        y = foot + 90
    for title, s in zip(('THE RANGER, five times enlarged: now, and new beside it', 'THE MAGE, five times enlarged: now, and new beside it'), sets):
        d.text((M, y), title, font=font(44), fill=(255, 255, 255))
        foot = y + 70 + max(max(a.height, b.height) for _, a, b in s) * 5
        x, room = M, (wide - 2 * M - sum((a.width + b.width) * 5 + 40 for _, a, b in s)) // 3
        for n, a, b in s:
            put(a, x, foot, 5)
            put(b, x + a.width * 5 + 40, foot, 5)
            d.text((x + a.width * 5 // 2, foot + 14), 'now', font=font(28), fill=(214, 216, 222), anchor='ma')
            d.text((x + a.width * 5 + 40 + b.width * 5 // 2, foot + 14), 'new', font=font(28), fill=(255, 224, 150), anchor='ma')
            d.text((x + (a.width + b.width) * 5 // 2 + 20, foot + 52), n, font=font(28, False), fill=(214, 216, 222), anchor='ma')
            x += (a.width + b.width) * 5 + 40 + room
        y = foot + 130

    # ---- the counts ----
    say = lambda c: (f'{c[0]:.1f}', f'{c[1]:.0f} %', f'{c[2]:.0f} %')
    lines = ['COUNTED on the pictures 1:1, as docs/audit/2026-12-25/tools/patches.py counts: dots of one colour together / share in patches of 12 and more / neighbours of another colour.',
             'Aim: 5 and more; at most 45 %. In brackets: with his feather, with her braids.', '']
    d.text((M, y), 'THE COUNTS', font=font(44), fill=(255, 255, 255))
    d.text((M + 340, y + 14), 'aim: 5 dots and more of one colour together, at most 45 % neighbours of another colour; in brackets with his feather, with her braids', font=font(28, False), fill=(214, 216, 222))
    y += 78
    half = (wide - 2 * M) // 2
    heads = ('', 'dots together', 'in patches of 12+', 'other neighbours')
    xs = (0, 330, 760, 1200)
    for c, who in enumerate(('ranger', 'mage')):
        for h, x in zip((who.capitalize(),) + heads[1:], xs):
            d.text((M + c * half + x, y), h, font=font(28), fill=(255, 224, 150))
        lines.append(who.upper())
        for i, s in enumerate(('frontL', 'front', 'backL', 'side', 'toward', 'sideL', 'back', 'away')):
            now, new, full = counted(own(who, 'nowbare', s)), counted(own(who, 'bare', s)), counted(own(who, 'new', s))
            a, b, f = say(now), say(new), say(full)
            Y = y + 46 + i * 40
            d.text((M + c * half, Y), SEEN[s], font=font(28, False), fill=(232, 233, 238))
            for k in range(3):
                d.text((M + c * half + xs[k + 1], Y), f'{a[k]}  >  {b[k]}  ({f[k]})', font=font(28, False), fill=(232, 233, 238))
            lines.append(f'  {SEEN[s]:<12} now {" / ".join(a):<20} new {" / ".join(b):<20} ({" / ".join(f)})')
    y += 46 + 8 * 40 + 20
    all10 = {n: counted(i) for n, i in ten.items()}
    lo, hi = (lambda k: min(c[k] for c in all10.values())), (lambda k: max(c[k] for c in all10.values()))
    text = f'The other ten, front left: {lo(0):.1f} to {hi(0):.1f} dots together, {lo(1):.0f} to {hi(1):.0f} % in patches of 12 and more, {lo(2):.0f} to {hi(2):.0f} % neighbours of another colour.'
    d.text((M, y), text, font=font(28, False), fill=(214, 216, 222))
    lines += ['', text] + [f'  {n:<12} {" / ".join(say(c))}' for n, c in all10.items()]
    y += 40 + M
    img.crop((0, 0, wide, y)).quantize(256, method=Image.MEDIANCUT, dither=Image.NONE).save(page, optimize=True) if '--small' in args else img.crop((0, 0, wide, y)).save(page, optimize=True)
    print('\n'.join(lines))
    if 'out' in more:
        open(more['out'], 'w').write('\n'.join(lines) + '\n')
    print(page, (wide, y), os.path.getsize(page) // 1024, 'KB')


main()
