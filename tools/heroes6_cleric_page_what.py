# (what stands on the pages: read by heroes6_cleric_page.py)
TOMB, QUARRY = 'floor1_bare.png', 'floor6_bare.png'
SPOT, OPEN = (633, 330), (640, 470)
A = 'side'
# ---- page one's
want('p_front', move='stand', f=0, side='front', heat=2); want('p_back', move='stand', f=0, side='back', heat=2)
want('p_swing', move='tap1', f=9, side='front', smoke=True, heat=2.6)
want('p_fight', move='tap1', f=9, side='side', smoke=True, heat=2.6, coals=[8, 16])
for n, h in (('low', .7), ('warm', 1.8), ('white', 3)): want('c_' + n, move='stand', f=0, side='toward', heat=h)
for e in ('ember', 'frost', 'storm'): want('e_' + e, move='tap3', f=9, side='side', smoke=True, heat=3, element=e, coals=[8, 14])
for s in ('front', 'toward', 'frontL', 'sideL', 'backL', 'away', 'back', 'side'): want('l_' + s, move='stand', f=0, side=s, heat=1.6)
# ---- page two's
want('t1a', move='tap1', f=6, side=A, smoke=True, life=.3, heat=2.2); want('t1', move='tap1', f=8, side='front', smoke=True, heat=2.8, coals=[7, 12])
want('t2', move='tap2', f=8, side='front', smoke=True, heat=2.8, coals=[7, 12]); want('t3', move='tap3', f=8, side='front', smoke=True, heat=2.8, coals=[8, 8])
want('w1', move='hold_on', f=3, side='front', ward=1, hits=0); want('w2', move='hold_on', f=12, side='front', ward=1, hits=4); want('w3', move='hold_end', f=5, side='front', splinters=.13, hits=5)
for i, f in enumerate((1, 3, 5, 9)): want(f'r{i}', move='roll', f=f, side=A)
want('j1', move='big_1', f=9, side='front', smoke=True, life=.5); want('j2', move='big_2', f=8, side='front', smoke=True, life=.62); want('j3', move='big_3', f=7, side='front', smoke=True, life=.8)
for n, mv, f, e in (('k_ember', 'tap1', 9, 'ember'), ('k_frost', 'big_go', 17, 'frost'), ('k_storm', 'big_go', 17, 'storm')): want(n, move=mv, f=f, side='front', element=e, heat=3, smoke=mv != 'big_go', life=.4, **({'judge': .56 if e == 'frost' else .44} if mv == 'big_go' else {'coals': [8, 20]} if mv == 'tap1' else {}))
want('g1', move='big_go', f=10, side='front', smoke=True, judge=.05, life=.4, before=['big_3', 24]); want('g2', move='big_go', f=17, side='front', judge=.34); want('end', move='fall', f=70, side='front')
open(SC + '/spec.json', 'w').write(json.dumps(SPECS))
n = 4; ps = []
for i in range(n):
    open(f'{SC}/spec{i}.json', 'w').write(json.dumps(SPECS[i::n])); ps.append(subprocess.Popen(['node', '--import', 'tsx', 'tools/heroes6_cleric_layers.ts', f'{SC}/spec{i}.json', LAY]))
if any(p.wait() for p in ps): sys.exit('the layers failed')
M = 40
S0, AR, CH = 'skeleton', 'archer', 'champion'

# ================ PAGE ONE
p = Page(2400, 2330)
x = p.text(M, 26, 'THE CLERIC', 62, True); p.text(x + 34, 48, 'Black iron with fire in it, three arm-lengths of chain, and all her weight behind it.', 34)
y = 124
def head(p, x, y, t, sub='', n=34): e = p.text(x, y, t, n, True, HEAD); p.text(e + 18, y + 6, sub, 27) if sub else None
head(p, M, y, 'WHO SHE IS'); y += 50
b = (-50, -72, 50, 24)
p.put(times(scene(TOMB, SPOT, b, 'p_front', glow=[(-24, 0, 22)]), 7), M, y); p.put(times(scene(TOMB, SPOT, b, 'p_back', glow=[(24, 2, 22)]), 7), M + 716, y)
sw = times(scene(TOMB, SPOT, (-150, -104, 72, 64), 'p_swing', glow=[(-60, -10, 34)]), 4); sw = scene(TOMB, SPOT, (-66, -84, 156, 84), 'p_swing', glow=[(80, 20, 40)])
p.put(times(sw, 4), M + 1432, y)
yy = y + 7 * 96 + 8
p.text(M, yy, 'From the front: broad, sure, sleeves rolled up', 27); p.text(M + 716, yy, 'From behind: her veil, and the chain round her arm', 27); p.text(M + 1432, yy, 'The flail in the air: fire torn off it', 27)
y = yy + 62
head(p, M, y, 'IN A FIGHT', 'as big as on your phone'); head(p, 1346, y, 'HER FLAIL', 'the coals in it', 34); y += 50
foes = [(S0, 2, 2, 8, 112, -6, dict(hit=.25, up=5, rot=16)), (S0, 2, 1, 2, 128, 40), (S0, 2, 1, 5, 84, 46, dict(hit=.35, rot=10)), (S0, 3, 1, 3, 70, -64), (S0, 0, 1, 4, -92, -34), (S0, 1, 2, 7, -74, 52), (AR, 2, 2, 6, 236, -30), (AR, 2, 1, 4, 206, 74), (CH, 2, 1, 6, 168, 14), (S0, 0, 1, 2, -150, 18), (AR, 3, 1, 1, 30, 112)]
ph = scene(TOMB, SPOT, (-633, -330, 633, 254), 'p_fight', foes, glow=[(40, -20, 60)]).convert('RGBA')
hud = Image.open(f'{PL}/floor1_fight3.png').convert('RGBA')
for r in ((0, 0, 220, 136), (1122, 4, 1262, 134), (520, 516, 812, 580), (1200, 512, 1260, 584)): ph.paste(hud.crop(r), r[:2])
def label(c, x0, x1, t):
    ImageDraw.Draw(c).rectangle((x0, 538, x1, 570), fill=hud.getpixel((x0 + 2, 537))); pix(c, x0 + 3, 546, t, (255, 255, 255))
label(ph, 567, 643, 'FLAIL'); label(ph, 699, 805, 'WARD')
ic = scene(TOMB, SPOT, (-45, -35, -15, -5), 'c_white'); ph.paste(ic.resize((32, 32), Image.NEAREST), (528, 538))
ic = Image.open(f'{LAY}/w1.png').convert('RGBA').crop((328, 206, 366, 274)).resize((19, 34), Image.NEAREST); ImageDraw.Draw(ph).rectangle((660, 538, 691, 569), fill=(16, 14, 40)); ph.alpha_composite(ic, (666, 537))
p.put(ph.convert('RGB'), M, y)
cw = 338
for i, (n, t) in enumerate((('low', 'The fight begins: low'), ('warm', 'Longer in the fight: bright'), ('white', 'At their hottest: white'))):
    p.put(times(scene(TOMB, SPOT, (-45, -66, 36, 18), 'c_' + n, glow=[(-26, 4, 16 + 9 * i, .4 + .5 * i)]), 4), 1346 + i * 345, y); p.text(1346 + i * 345, y + 340, t, 23)
for i, (e, t) in enumerate((('ember', 'Fire'), ('frost', 'Frost'), ('storm', 'Lightning'))):
    c = {'ember': (96, 44, 14), 'frost': (34, 62, 110), 'storm': (60, 44, 120)}[e]
    p.put(times(scene(TOMB, SPOT, (-24, -64, 138, 22), 'e_' + e, glow=[(110, -4, 34, 1, c)]), 2), 1346 + i * 345, y + 382); p.text(1346 + i * 345, y + 558, t + ' in the coals', 23)
y += 585 + 22
head(p, M, y, 'BESIDE THE OTHERS'); y += 50
HER = 'godot/assets/heroes'
row = [('Brawler', baked(HD + '/brawler.json')), ('Warrior', baked(HER + '/warrior-anew.json')), ('Mage', baked('godot/assets/heroes_anew/mage.json')), ('CLERIC', None), ('Ranger', baked(HER + '/ranger_anew.json')), ('Tinkerer', baked(HD + '/tinkerer.json')), ('Demon', baked(HER + '/demon-anew.json'))]
def lineup(k, gap, w, h, foot, bg=None, flat=None, row=row):
    c = Image.open(f'{PL}/{TOMB}').convert('RGBA').crop((SPOT[0] - w // 2, SPOT[1] - foot, SPOT[0] - w // 2 + w, SPOT[1] - foot + h)) if bg is None else Image.new('RGBA', (w, h), bg)
    x0 = w // 2 - gap * 3 if len(row) == 7 else w // 2 - int(gap * 2.5)
    for i, (n, g) in enumerate(row):
        x = x0 + i * gap
        if i == 6: x += 40
        if g: im, ax, ay = g(0, 0, 0)
        else: im, ax, ay = Image.open(f'{LAY}/l_front.png').convert('RGBA'), 320, 270
        if flat: q = Image.new('RGBA', im.size, flat); q.putalpha(im.getchannel('A')); im = q
        else: s = Image.new('RGBA', c.size); ImageDraw.Draw(s).ellipse((x - 20, foot - 8, x + 22, foot + 9), fill=(6, 4, 18, 110)); c.alpha_composite(s)
        t = Image.new('RGBA', c.size); t.paste(im, (x - ax, foot - ay)); c.alpha_composite(t)
    return c.convert('RGB').resize((w * k, h * k), Image.NEAREST)
p.put(lineup(4, 88, 580, 112, 88, row=row[:6]), M, y)
for i, (n, _) in enumerate(row[:6]): p.text(M + 4 * (290 - 220 + i * 88) - 50, y + 4 * 112 + 6, n, 27, n == 'CLERIC')
y += 4 * 112 + 54
p.im.crop((0, 0, 2400, y)).save(OUT + '/page_1.png'); print('page 1', y)
# ---- for us: the line-up at one and at six, dark and light; the outlines
w = Page(690 * 4 + 40, 200 + 180 * 4 + 40)
w.put(lineup(1, 76, 690, 180, 150), 20, 10); w.put(lineup(1, 76, 690, 180, 150, (150, 142, 128, 255)), 720, 10); w.put(lineup(4, 76, 690, 180, 150, (150, 142, 128, 255)), 20, 200); w.im.save(OUT + '/line_up.png')
o = Page(690 * 3 + 40, 180 * 4 + 340); o.put(lineup(1, 76, 690, 180, 150, (236, 234, 238, 255), (26, 24, 44, 255)), 20, 10); o.put(lineup(3, 76, 690, 180, 150, (236, 234, 238, 255), (26, 24, 44, 255)), 20, 200)
for i, s in enumerate(('front', 'toward', 'frontL', 'sideL', 'backL', 'away', 'back', 'side')):
    im = Image.open(f'{LAY}/l_{s}.png').convert('RGBA').crop((270, 200, 370, 290)); q = Image.new('RGBA', im.size, (26, 24, 44, 255)); q.putalpha(im.getchannel('A')); t = Image.new('RGBA', im.size, (236, 234, 238, 255)); t.alpha_composite(q); o.im.paste(t.convert('RGB').resize((200, 180), Image.NEAREST), (20 + i * 215, 750)); o.im.paste(t.convert('RGB'), (70 + i * 215, 940))
o.im.save(OUT + '/outline.png')

# ================ PAGE TWO
p = Page(2400, 4100)
x = p.text(M, 26, 'THE CLERIC: WHAT SHE DOES', 54, True); y = 112
def three(p, y, items, k, gap=8):
    x = M
    for im, t in items: im = times(im, k) if k > 1 else im; p.put(im, x, y); p.text(x, y + im.height + 6, t, 27); x += im.width + gap
    return y + im.height + 58
head(p, M, y, 'TAP', 'Three swings, and the iron never stops.'); y += 48
bx = (-132, -96, 132, 66) ; f0 = [(S0, 2, 2, 5, 96, -4), (S0, 2, 1, 2, 104, 32), (S0, 2, 1, 4, 82, -46)]
bx = (-104, -84, 152, 74)
y = three(p, y, [
  (scene(TOMB, SPOT, bx, 't1', [(S0, 2, 2, 5, 92, 50, dict(hit=.35, rot=34, up=9)), (S0, 2, 1, 2, 28, 66, dict(rot=14, up=3)), (S0, 2, 1, 4, 116, -4), (AR, 2, 1, 4, 138, 34)], glow=[(70, 40, 50)]), 'One: round and across, the chain at full length.'),
  (scene(TOMB, SPOT, bx, 't2', [(S0, 2, 1, 5, 94, 52, dict(hit=.35, rot=-62, up=8)), (S0, 2, 1, 2, 110, 2, dict(rot=-34, up=5)), (S0, 2, 1, 4, 18, 70), (AR, 2, 1, 4, 140, 30)], glow=[(70, 40, 50)]), 'Two: off her elbow and back, low, at the knees.'),
  (scene(TOMB, SPOT, bx, 't3', [(S0, 2, 1, 5, 106, 62, dict(hit=.35, rot=40, up=16)), (S0, 2, 1, 2, 30, 66), (S0, 2, 1, 4, 104, -8), (AR, 2, 1, 4, 142, 26)], glow=[(80, 46, 50)]), 'Three: round her neck, and out straight like a spear.')], 3, 8)
head(p, M, y, 'HOLD: THE WARD', 'Her free hand, and a wall of light before it.'); y += 48
arrows = [(AR, 2, 2, 12, 120, 34), (AR, 2, 2, 12, 134, 78), (S0, 2, 1, 3, 100, -4)]
y = three(p, y, [
  (scene(QUARRY, OPEN, (-84, -80, 172, 72), 'w1', [(AR, 2, 2, 12, 116, 20), (AR, 2, 2, 14, 140, 62), (S0, 2, 1, 3, 94, -14)]), 'Up: nothing gets through.'),
  (scene(QUARRY, OPEN, (-84, -80, 172, 72), 'w2', [(AR, 2, 2, 20, 124, 20), (AR, 2, 2, 22, 146, 62), (S0, 2, 2, 9, 54, 36)]), 'Every blow stays in it as a crack of light.'),
  (scene(QUARRY, OPEN, (-84, -80, 172, 72), 'w3', [(AR, 2, 1, 2, 126, 26, dict(hit=.2, rot=30, up=8)), (AR, 2, 1, 4, 150, 72, dict(hit=.15, rot=22, up=5)), (S0, 2, 1, 3, 78, 38, dict(hit=.3, rot=48, up=14))]), 'Let go: it all goes back, in splinters.')], 3, 8)
head(p, M, y, 'SWIPE: THE ROLL', 'Heavy, over one shoulder, the iron hugged to her.'); y += 48
strip = None; c = scene(TOMB, SPOT, (-290, -68, 290, 22), None).convert('RGBA')
for i, (n, dx) in enumerate((('l_side', -220), ('r0', -140), ('r1', -60), ('r2', 30), ('r3', 120), ('l_side', 215))):
    t = Image.new('RGBA', c.size); ImageDraw.Draw(t).ellipse((290 + dx - 20, 60, 290 + dx + 22, 76), fill=(6, 4, 18, 105)); c.alpha_composite(t)
    im = Image.open(f'{LAY}/{n}.png').convert('RGBA').crop((270, 202, 370, 290)); c.alpha_composite(im, (290 + dx - 50, 0))
p.put(times(c.convert('RGB'), 4), M, y); y += 90 * 4 + 24
head(p, M, y, 'SWIPE AND HOLD: JUDGEMENT', 'Hold your thumb down. The circle grows, and so does what comes.'); y += 48
y = three(p, y, [(scene(TOMB, SPOT, (-128, -140, 128, 30), n, [(S0, 0, 1, 4, -108, -10), (S0, 2, 1, 2, 104, 20), (S0, 2, 1, 6, 74, -54), (AR, 2, 1, 2, 118, -40), (S0, 1, 1, 3, -70, 38)] , glow=[(0, 6, 34 + 14 * i, .6 + .2 * i)]), t) for i, (n, t) in enumerate((('j1', 'First: a circle over her head.'), ('j2', 'Second: wider, faster. She leans against it.'), ('j3', 'Third: the whole chain. Nobody comes near.')))], 3, 8)
crowd = [(S0, 2, 2, 8, 66, 26, dict(hit=.3, rot=-50, up=34)), (S0, 2, 1, 3, 104, 104, dict(hit=.2, rot=42, up=30)), (S0, 2, 1, 5, 236, 66, dict(hit=.35, rot=60, up=52)), (AR, 2, 1, 3, 206, 158, dict(hit=.3, rot=48, up=30)), (S0, 2, 2, 9, 268, 118, dict(hit=.3, rot=74, up=58)),
         (S0, 2, 1, 1, 320, 62), (S0, 2, 1, 4, 352, 108), (S0, 2, 1, 6, 296, 146), (AR, 2, 2, 6, 372, 60), (CH, 2, 1, 5, 330, 22), (S0, 2, 1, 2, 286, 18), (AR, 2, 2, 4, 232, 4), (S0, 0, 1, 3, -84, 26), (S0, 3, 1, 5, 20, 86), (S0, 2, 1, 0, 386, 142)]
at = (470, 262)
big = times(scene(TOMB, at, (-150, -84, 430, 112), 'g2', crowd, glow=[(80, 48, 40, .7), (200, 104, 110, 1.6)]), 4)
p.put(big, M, y); p.text(M, y + big.height + 6, 'Let go: all of it comes down, and a wall of fire walks on from it down the hall.', 32, True); y += big.height + 62
head(p, M, y, 'LATER: THREE WAYS TO PLAY HER', 'What burns in the iron.'); y += 48
C = {'ember': (110, 48, 14), 'frost': (34, 62, 110), 'storm': (64, 46, 130)}
y = three(p, y, [
  (times(scene(TOMB, SPOT, (-104, -90, 152, 80), 'k_ember', [(S0, 2, 2, 5, 84, -40, dict(hit=.35, rot=40, up=12)), (S0, 2, 1, 2, 116, 8, dict(hit=.2, rot=20, up=5)), (S0, 2, 1, 4, 126, 48), (S0, 1, 1, 4, 10, 74)], glow=[(70, 10, 60, 1, C['ember'])]), 3), 'EMBER: fire.'),
  (times(scene(TOMB, (420, 250), (-70, -110, 314, 145), 'k_frost', [(S0, 2, 2, 8, 96, -14, dict(hit=.3, rot=-40, up=30)), (S0, 2, 1, 3, 190, 34, dict(hit=.3, rot=50, up=34)), (S0, 2, 1, 5, 176, 100, dict(hit=.2, rot=30, up=22)), (S0, 2, 1, 4, 258, 70), (S0, 2, 1, 1, 268, 14), (AR, 2, 1, 2, 288, 110)], glow=[(130, 60, 90, 1.2, C['frost'])]), 2), 'FROST: ice, breaking up out of the floor.'),
  (times(scene(TOMB, (420, 280), (-70, -140, 314, 115), 'k_storm', [(S0, 2, 2, 8, 176, 10, dict(hit=.45, rot=-40, up=20)), (S0, 2, 1, 3, 190, 62, dict(hit=.45, rot=50, up=14)), (S0, 2, 1, 4, 262, 74), (S0, 2, 1, 1, 256, 14), (AR, 2, 1, 2, 290, 44)], glow=[(130, 50, 100, 1.4, C['storm'])]), 2), 'STORM: lightning that walks.')], 1, 8)
p.im.crop((0, 0, 2400, y)).save(OUT + '/page_2.png'); print('page 2', y)
