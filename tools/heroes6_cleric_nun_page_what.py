# (what stands on the warrior nun's page: read by heroes6_cleric_nun_page.py)
MAGE, MAGE2, GLAD = 'heroes_anew/mage', 'heroes/mage_moves', 'heroes/gladiator_anew'
S, R = 'skeleton', 'archer'
FLOORS = json.load(open(FL + '/floors.json'))   # {"2": [picture, [x, y]], ...}: the place chosen on each floor, the point she stands on
F2, F4, F18 = FLOORS['2'], FLOORS['4'], FLOORS['18']; F2B = [F2[0], [F2[1][0] + 44, F2[1][1] - 14]]
M, G = 40, 12
W = 2400
im = Image.new('RGB', (W, 6000), PAPER); d = ImageDraw.Draw(im)
def text(x, y, t, n=30, b=False, c=INK): d.text((x, y), t, font=font(n, b), fill=c); return x + d.textlength(t, font=font(n, b))
def head(y, t, sub=''): e = text(M, y, t, 36, True, HEAD); text(e + 18, y + 7, sub, 27) if sub else None; return y + 52
def put(p, x, y): im.paste(p, (int(x), int(y))); return x + p.width
def bare(name, box, k):
    c = Image.new('RGBA', (box[2] - box[0], box[3] - box[1]), BG + (255,)); c.alpha_composite(lay(name).crop((AX + box[0], AY + box[1], AX + box[2], AY + box[3]))); return times(c.convert('RGB'), k)
text(M, 24, 'THE CLERIC: WARRIOR NUN', 60, True); y = 116

# (a) his December drawing and she
y = head(y, 'DECEMBER, AND NOW')
def december(v): return Image.open(f'{DEC}/templar_idle_{v}_every_frame_1.png').convert('RGB').crop((5, 62, 221, 350)).resize((432, 576), Image.NEAREST)
x = M; w = (W - 2 * M - 3 * G - 2 * 432) // 2; b = w // 12
for v, n, t in (('front', 's_front', 'front'), ('back', 's_back', 'behind')):
    put(december(v), x, y); text(x, y + 582, 'December, ' + t, 27); x += 432 + G
    put(bare(n, (-b, -76, w // 6 - b, 20), 6), x, y); text(x, y + 582, 'Now, ' + t, 27); x += w + G
y += 640

# (b) her head
y = head(y, 'HER FACE, ALL ROUND')
for i, s in enumerate(SIDES): put(bare('s_' + s, (-18, -62, 18, -24), 8), M + i * 290, y)
y += 38 * 8 + 28

# (c) all eight sides
y = head(y, 'FROM EVERY SIDE')
for i, s in enumerate(SIDES): put(bare('s_' + s, (-48, -72, 48, 22), 3), M + i * 290, y)
y += 94 * 3 + 28

# (d) at the phone's own size
y = head(y, 'AS BIG AS ON YOUR PHONE', 'floors 2, 4 and 18, between the Mage and the Gladiator')
w = (W - 2 * M - 2 * G) // 3
for i, (fl, hit, mg, gl) in enumerate(((F2, 'hit2', (MAGE2, 0, 0, 6), (GLAD, 0, 6, 7)), (F4, 'hit4', (MAGE2, 7, 0, 6), (GLAD, 7, 6, 7)), (F18, 'hit18', (MAGE2, 0, 1, 6), (GLAD, 0, 6, 7)))):
    who = [((MAGE, 0, 0, 0), -300, 0), ('s_front', -205, 0), ((GLAD, 0, 0, 0), -118, 0), (mg, -10, 0), (hit, 120 if hit != 'hit18' else 135, 0), (gl, 272, 0)]
    put(scene(fl, (-w // 2, -150, w - w // 2, 90), who, glow=[(175, 10, 40)]), M + i * (w + G), y)
y += 240 + 30

# (e) what she does
K = 3; w3 = (W - 2 * M - 2 * G) // 3; bw = w3 // K
def three(y, fl, h, up, cells):
    for i, (n, dx, t, foes, glow) in enumerate(cells):
        put(times(scene(fl, (-dx, -up, bw - dx, h - up), [(n, 0, 0)], foes, glow), K), M + i * (w3 + G), y); text(M + i * (w3 + G), y + h * K + 6, t, 27)
    return y + h * K + 58
y = head(y, 'TAP', 'flail, shield, flail')
y = three(y, F2B, 150, 112, [
    ('t1', 108, 'One: round and across, her whole back in it.', [(100, -26, (S, 2, 3, 8, .3, 20, 24)), (122, 16, (R, 2, 3, 6, .2, 8, 10))], [(70, -10, 46)]),
    ('t2', 100, 'Two: the shield, flat into them.', [(104, 20, (S, 2, 1, 3, .4, 4, 26)), (128, 50 - 24, (S, 2, 3, 6, 0, 0, 20))], [(74, 20, 40)]),
    ('t3', 100, 'Three: over her head, and out straight.', [(112, 34, (R, 2, 3, 7, .4, 10, 30)), (136, -20, (S, 2, 1, 2))], [(90, 28, 46)])])
y = head(y, 'HOLD: THE WARD', 'the shield she carries grows to twice her height')
y = three(y, F4, 160, 124, [
    ('w1', 86, 'It grows out of her palm.', [(116, 26, (S, 2, 1, 2)), (140, -14, (R, 2, 2, 5))], [(20, 6, 40)]),
    ('w2', 86, 'What strikes it stays in it as light.', [(78, 26, (S, 2, 2, 9)), (134, 0, (R, 2, 2, 5)), (112, 4, (S, 2, 2, 4))], [(30, 6, 46)]),
    ('w3', 86, 'Let go: it bursts forward with all it took.', [(150, 30, (S, 2, 3, 7, .4, 14, 40)), (152, -14, (R, 2, 3, 7, .3, 34, 30))], [(70, 10, 80)])])
y = head(y, 'SWIPE AND HOLD: JUDGEMENT', 'the chain runs out link by link')
ring = lambda r: [(r, 14, (S, 2, 1, 2)), (r - 14, -46, (R, 2, 1, 4)), (-r + 6, 26, (S, 0, 1, 5))]
y = three(y, F18, 200, 166, [
    ('j1', 128, 'First.', ring(104), [(0, 0, 34)]), ('j2', 128, 'Second: wider, faster.', ring(112), [(0, 0, 50)]), ('j3', 128, 'Third: all of it.', ring(120), [(0, 0, 70)])])
bw4 = (W - 2 * M) // 4
gone = [(206, 26, (S, 2, 3, 8, .45, 70, 60)), (226, 92, (S, 2, 3, 6, .4, 30, -40)), (150, -20, (R, 2, 3, 8, .3, 44, 80)), (268, 40, (R, 2, 3, 6, .45, 40, 30)), (238, -12, (S, 2, 3, 4, .3, 22, 24)), (300, 74, (S, 2, 1, 3)), (330, 20, (R, 2, 1, 4)), (-66, 34, (S, 0, 1, 4)), (330, -44, (S, 2, 1, 6)), (-90, -30, (R, 0, 1, 2))]
put(times(scene(F18, (-170, -118, bw4 - 170, 132), [('g', 0, 0)], gone, [(130, 60, 110), (180, 80, 90, .8)]), 4), M, y); y += 250 * 4 + 6
text(M, y, 'Let go: her whole weight comes down, and what it lit walks on down the hall.', 30, True); y += 60
y = head(y, 'SWIPE: THE ROLL', 'the shield folds into her hand and snaps open as she rises')
rw = (W - 2 * M) // 3
c = scene(F2, (-rw // 2, -72, rw - rw // 2, 34), [('r0', -300, 0), ('r1', -160, 0), ('r2', 40, 0), ('r3', 184, 0)])
put(times(c, 3), M, y); y += c.height * 3 + 30
im.crop((0, 0, W, y)).save(OUT, quality=88, subsampling=0); print(OUT, W, y, os.path.getsize(OUT))
