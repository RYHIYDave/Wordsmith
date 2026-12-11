# THE MONSTERS' TRUE FACINGS, CONTACT PAGES FOR THE OWNER (docs/art/facings.md): every figure declared four or eight sides
# (src/render/monster_sides.ts), one row each, its standing picture from every side as the game holds it (godot/assets/monsters,
# the very sheets it loads), in the game's order; and, outlined in gold, its TRUE BACK where it has one: what the game draws in place of
# side 1 with the switch on. Pages about 1600 wide, at most 20 figures each, the enemies of four sides first, then the bosses of eight.
#   python3 tools/facings_contact.py [out dir]
import json, os, re, sys
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MON = os.path.join(ROOT, 'godot/assets/monsters')
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'docs/mockups/facings/all')
FOUR = ['front', 'back', 'frontL', 'backL']
EIGHT = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side']
BG = (30, 28, 40)
CELL_BG = (42, 40, 56)
GOLD = (255, 200, 60)
W = 1600
PER = 20

src = open(os.path.join(ROOT, 'src/render/monster_sides.ts')).read()
block = src[src.index('MONSTER_SIDES'):src.index('};', src.index('MONSTER_SIDES'))]
decl = [(k, int(v)) for k, v in re.findall(r"^\s*'?([\w:]+)'?: ([48]),", block, re.M)]
lists = json.load(open(os.path.join(MON, 'lists.json')))
breach = json.load(open(os.path.join(ROOT, 'godot/assets/breach/lists.json')))
font = ImageFont.load_default(size=18)
small = ImageFont.load_default(size=14)
sheets = {}


def standing(name):
    """Each side's standing picture (its `idle` list's first frame), cut from its sheet, at the game's size; and the true back's index."""
    js = json.load(open(os.path.join(MON, name + '.json')))
    info = lists.get(name) or breach.get(name)
    li = [l['name'] for l in info['lists']].index('idle')
    at = js['at']
    out = {}
    for k in range(0, len(at), 4):
        side, l, fr, idx = at[k:k + 4]
        if l != li or fr != 0:
            continue
        s, x, y, w, h, part = js['frames'][idx]
        path = os.path.join(MON, js['sheets'][s])
        if path not in sheets:
            sheets[path] = Image.open(path).convert('RGBA')
        d = js['parts'][part].get('density', 1)
        im = sheets[path].crop((x, y, x + w, y + h))
        # (at the game's own size: `density` picture pixels to a game pixel; then twice, as the game shows it on a phone)
        out[side] = im.resize((max(1, round(w * 2 / d)), max(1, round(h * 2 / d))), Image.NEAREST)
    return out, js.get('trueBack', -1)


def page(rows, count, title, path):
    names = FOUR if count == 4 else EIGHT
    cols = count + 1
    label_w = 150
    cw = (W - label_w - 20) // cols
    figs = [(n, *standing(n.replace(':', '_'))) for n in rows]
    # (each row as tall as its tallest picture, every picture shrunk alike if any is too wide for its cell)
    heights = []
    for n, pics, tb in figs:
        # (as big as its cells allow, in whole steps so its pixels stay square: at most 3 times, at most 180 tall)
        fit = min(min((cw - 12) / p.width for p in pics.values()), 180 / max(p.height for p in pics.values()))
        k = max(1, min(3, int(fit))) if fit >= 1 else fit
        heights.append((k, int(max(p.height for p in pics.values()) * k) + 16))
    H = 70 + sum(h for _, h in heights) + 20
    img = Image.new('RGB', (W, H), BG)
    dr = ImageDraw.Draw(img)
    dr.text((20, 10), title, fill=(235, 235, 245), font=font)
    for c, nm in enumerate(names + ['TRUE BACK']):
        dr.text((label_w + 10 + c * cw + 6, 42), f'{c}: {nm}' if c < count else 'true back (switch on)', fill=GOLD if c == count else (190, 190, 210), font=small)
    y = 66
    for (n, pics, tb), (k, h) in zip(figs, heights):
        dr.text((12, y + h // 2 - 10), n, fill=(235, 235, 245), font=font)
        for c in range(cols):
            x0 = label_w + 10 + c * cw
            side = c if c < count else tb
            dr.rectangle((x0 + 2, y + 2, x0 + cw - 3, y + h - 3), fill=CELL_BG, outline=GOLD if (c == count and tb >= 0) else None, width=3)
            if side is None or side < 0 or side not in pics:
                if c == count:
                    dr.text((x0 + 10, y + h // 2 - 8), 'back already true', fill=(120, 120, 140), font=small)
                continue
            p = pics[side]
            if k != 1:
                p = p.resize((max(1, int(p.width * k)), max(1, int(p.height * k))), Image.NEAREST)
            img.paste(p, (x0 + (cw - p.width) // 2, y + h - 8 - p.height), p)
        y += h
    img.save(path)
    return path


os.makedirs(OUT, exist_ok=True)
for count, label in [(4, 'enemies'), (8, 'bosses')]:
    group = [n for n, c in decl if c == count]
    pages = [group[i:i + PER] for i in range(0, len(group), PER)]
    for p, rows in enumerate(pages, 1):
        title = f'{"Enemies, 4 sides" if count == 4 else "Bosses, 8 sides"}, page {p} of {len(pages)}: standing, every side as the game holds it (gold: the true back, drawn for side 1 with the switch on)'
        print(page(rows, count, title, os.path.join(OUT, f'{label}_{p}.png')))
