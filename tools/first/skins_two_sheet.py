"""Lays out what tools/first/skins_two_dump.ts painted (tools/first/skins_two_sheet.sh): a row a weapon, each hero's on a sheet of their own, and all of them on one."""
import sys
from PIL import Image, ImageDraw, ImageFont
W, O, *H = sys.argv[1:]
BG, FLOOR, INK = (74, 70, 84), (58, 55, 68), (236, 228, 208)
font = lambda n: ImageFont.load_default(size=n)
S = {"gladiator": ("THE GLADIATOR", ["alone, x4", "with the shield, x3", "two swords, x3", "a blow, x3"], [("oldfavourite", "OLD FAVOURITE", "an old trident cut down to a sword: a worn blade between two barbed tines of green bronze"), ("heavyhaul", "HEAVY HAUL", "a blade that ends in a boat hook, his net bunched at the guard, lead weights on it"), ("tothedeath", "TO THE DEATH", "black iron with a red edge, two great thorns on its back, a shackle and a spiked chain at the pommel"), ("uproar", "UPROAR", "a gilt spearhead as long as a sword, the crowd's blue ribbons tied under it")]),
     "cannoneer": ("THE CANNONEER", ["alone, x4", "standing, x3", "standing, from before, x3", "a shot, x3"], [("bearhug", "BEAR HUG", "a bear's pelt over a black gun, its two paws shut round the neck of it"), ("leakykeg", "LEAKY KEG", "a long oak keg for a gun, one stave split, the powder running out"), ("bigmouth", "BIG MOUTH", "a copper mouth as wide as a barrel, iron teeth in its two lips"), ("swivelgun", "SWIVEL GUN", "a slim blue gun in a great brass fork with its pin, a heavy round mouth"), ("ghostship", "GHOST SHIP", "pale drowned planks, a stern castle, his light in the gun ports, torn sail"), ("ninepins", "NINEPINS", "painted like a skittle, white with red rings, three black balls on a rail")]),
     "necromancer": ("THE NECROMANCER", ["alone, x4", "standing, x3", "standing, from before, x3", "a sweep, x3"], [("rookery", "ROOKERY", "a dead branch with a nest in its fork, a raven in it and one on the blade"), ("blackflock", "BLACK FLOCK", "a raven's whole wing spread behind the edge"), ("oldguard", "OLD GUARD", "three skulls, each with an iron band round the brow, in a row on the blade's back"), ("onebyone", "ONE BY ONE", "five shards of bone, each by itself, on a thread of her light"), ("bonegrown", "BONEGROWN", "shaft and blade one bone that has gone on growing: knuckles and spurs"), ("carrioncall", "CARRION CALL", "a great raven's skull, the blade its beak, a red rag hanging")]),
     "demon": ("THE DEMON", ["standing, x3", "standing, x3", "a rake, x3"], [("debtcollectors", "THE DEBT COLLECTORS", "gold claws, gold rings round wrists and horns, coins on strings"), ("longburn", "THE LONG BURN", "black claws that burn at the edge, fire along the arms, burning bands on the horns"), ("unsignedpair", "THE UNSIGNED PAIR", "blank parchment: wound round the horns, torn strips and a seal at the wrists")])}
def cell(k, c, times):
    im = Image.open(f"{W}/{k}-{c}.png").convert("RGBA"); ax, ay = map(int, open(f"{W}/{k}-{c}.at").read().split()); b = im.getbbox()
    return im.crop(b).resize(((b[2] - b[0]) * times, (b[3] - b[1]) * times), 0), (ax - b[0]) * times, (ay - b[1]) * times
sheets = []
for h in H:
    title, heads, rows = S[h]; cols = ["b", "c", "d"] if h == "demon" else ["a", "b", "c", "d"]
    C = [[cell(k, c, 4 if c == "a" else 3) for c in cols] for k, _, _ in rows]
    wide = [max(r[i][0].width for r in C) + 36 for i in range(len(cols))]; full = max(sum(wide), 900)
    tall = [max(x[0].height for x in r) + 74 for r in C]; im = Image.new("RGB", (full, 84 + sum(tall)), BG); d = ImageDraw.Draw(im)
    d.text((18, 8), title, font=font(34), fill=INK); x = 0
    for w, t in zip(wide, heads): d.text((x + 18, 54), t, font=font(18), fill=(176, 168, 176)); x += w
    y = 84
    for (k, name, says), r, t in zip(rows, C, tall):
        d.rectangle((0, y, full, y + 2), fill=FLOOR); d.text((18, y + 8), name, font=font(24), fill=INK); d.text((30 + d.textlength(name, font=font(24)), y + 13), says, font=font(18), fill=(200, 192, 196)); x = 0
        for (p, ax, ay), w, c in zip(r, wide, cols):
            px = x + (w - p.width) // 2; py = y + 42 + (t - 54 - p.height) // (2 if c == "a" else 1)
            # (the floor under who stands)
            if c != "a": mid = p.crop((0, int(p.height * 0.8), p.width, p.height)).getbbox(); fx = px + (mid[0] + mid[2]) // 2; fy = py + p.height - 16; rx = 150 if h == "demon" else 84; d.ellipse((fx - rx, fy - rx // 4, fx + rx, fy + rx // 4), fill=FLOOR)
            im.paste(p, (px, py), p); x += w
        y += t
    im.quantize(192).save(f"{O}/{h}.png", optimize=True); sheets.append(im); print(h, im.size)
if len(H) > 1:
    # (one picture of all: two columns)
    L, R = sheets[0::2], sheets[1::2]; w0, w1 = max(s.width for s in L), max(s.width for s in R); im = Image.new("RGB", (w0 + w1 + 12, max(sum(s.height + 12 for s in q) for q in (L, R))), (40, 38, 48))
    for q, x in ((L, 0), (R, w0 + 12)):
        y = 0
        for s in q: im.paste(s, (x, y)); y += s.height + 12
    im.quantize(224).save(f"{O}/sheet.png", optimize=True); print("sheet", im.size)
