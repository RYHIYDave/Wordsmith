"""THE WHOLE MOUNTAIN: its sky, and what is drawn by hand over it. over4.py <pic4a.raw> <pic4.raw or -> <out.png>"""
import sys, random
from draw import *
FAR, NEAR, OUT = sys.argv[1:4]; TALL = len(sys.argv) > 4 and sys.argv[4] == 'tall'
r = take(FAR); H, W = r['z'].shape; ox, oy = PX, PY; y, x = np.mgrid[0:H, 0:W].astype(np.float32); px, py = x - ox, y - oy
im = np.zeros((H, W, 3), np.float32); C = lambda h: np.array(rgb(h), np.float32)
MX, MY, MR = 432, 62, 37
# --- THE SKY: night in five flat depths round the moon, their edges like torn paper, a little darker each ---
n1 = noise(W, H, 60, 3) * .6 + noise(W, H, 23, 4) * .3 + noise(W, H, 9, 5) * .1; d = np.hypot(px - MX, (py - MY) * 1.15) + (n1 - .5) * 90
im[:] = C('090b26')
for R, c in ((470, '0b0f2e'), (330, '0e1539'), (215, '121d48'), (128, '182859'), (76, '20366c')): im[d < R] = C(c)
# (a river of stars, one lighter cloud of them)
b = np.abs((px * .42 + py * 1.0) - 118 + (n1 - .5) * 70); im[(b < 26) & (d > 150)] = im[(b < 26) & (d > 150)] * .72 + C('26306a') * .28; im[(b < 11) & (d > 170)] = im[(b < 11) & (d > 170)] * .72 + C('343c7c') * .28
random.seed(8)
for i in range(430):
    X, Y = random.randrange(W), random.randrange(H); 
    if np.hypot(X - ox - MX, Y - oy - MY) < MR + 30: continue
    k = random.random(); near = b[Y, X] < 20
    if not near and k < .42: continue
    im[Y, X] = C('46529a') if k < .72 else C('8494cc') if k < .92 else C('dce8fa')
    if k > .982:
        for a, c in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            if 0 <= X + a < W and 0 <= Y + c < H: im[Y + c, X + a] = C('5a68ae')
# --- THE MOON: worn, pale, its seas; the dark side only just seen ---
q = np.hypot(px - MX, py - MY); m = q < MR; hi = noise(W, H, 15, 21) * .6 + noise(W, H, 7, 22) * .4; v = 1 - q / MR * .28 + ((px - MX) * .4 - (py - MY) * .55) / MR * .20 - (hi > .56) * .22 - (hi > .68) * .10
for lo, c in ((-9, '7f92bc'), (.46, 'a9bcd8'), (.62, 'cddcea'), (.78, 'eaf3f6'), (.95, 'fffef4')): im[m & (v > lo)] = C(c)
for cx, cy, cr in ((-15, 12, 5), (9, 17, 3.4), (-4, -20, 3), (19, -5, 4), (-22, -6, 2.6)):
    e = np.hypot(px - MX - cx, py - MY - cy); im[(e < cr)] = C('a9bcd8'); im[(np.abs(e - cr) < .7) & (px - MX - cx + py - MY - cy > 0)] = C('fffef4'); im[(np.abs(e - cr) < .7) & (px - MX - cx + py - MY - cy <= 0)] = C('8a9cc4')
im[(q >= MR) & (q < MR + 1.1)] = C('5a78ac'); im[(q >= MR + 1.1) & (q < MR + 5)] = im[(q >= MR + 1.1) & (q < MR + 5)] * .55 + C('3c5a92') * .45
# --- THE LAND, further and further into the haze: four flat steps ---
a = r['rgba'][..., 3] > 0; z = r['z']; col = r['rgba'][..., :3].astype(np.float32); glow = (col.max(-1) > 200) & (col[..., 0] > col[..., 2] + 40)
for lo, k in ((30, .10), (40, .26), (50, .40), (58, .52)):
    s = a & (z > lo) & ~glow; col[s] = r['rgba'][..., :3][s] * (1 - k) + C('2a4680') * k
im[a] = col[a]
P = Page(FAR); P.im = im; random.seed(4)
# (the slit in what glows under the swamp)
for j, w_ in enumerate((1, 1, 2, 3, 3, 3, 3, 3, 3, 2, 2, 1, 1)):
    for i in range(w_ + 2): P.dot(537 - (w_ + 2) // 2 + i, 211 + j, '8a5a18' if i in (0, w_ + 1) else '1c1024')
# --- THE MOON's way over the water; the prison's smoke ---
wat = r['part'] == r['part'][oy + 219, ox + 575]
for i in range(150):
    Y = random.randrange(oy + 190, oy + 262); w = 5 + (Y - oy - 190) * .30; X = int(ox + MX + random.gauss(0, 1) * w); n = random.choice([2, 3, 4, 6])
    if 0 <= X < W - 6 and wat[Y, X:X + n].all(): im[Y, X:X + n] = C('bcd6e2') if random.random() < .45 else C('7fa6c0')
wisps(P, [(405, 153, 52, 5, 46, 6, .9, .4, 1.15), (412, 158, 46, 4, 34, 5, 1.0, 2.6, 1.0), (398, 162, 34, 3.5, 20, 4, 1.0, 4.0, .9)], ['161c40', '4a5684', '8c9cc8', '8a5648', 'f0a45c'], warm=9)
if NEAR != '-':
    n = take(NEAR); m = n['rgba'][..., 3] > 0; P.im[m] = n['rgba'][..., :3][m]; P.r = n
WHO, Z = P.r['who'], P.r['z']
def put(x, y, rows, pal, who, z=8.0):
    """Dots by hand that belong to somebody: his edge goes round them too."""
    for j, row in enumerate(rows):
        for i, ch in enumerate(row):
            if ch not in '. ': P.dot(x + i, y + j, pal[ch]); X, Y = P.at(x + i, y + j); WHO[Y, X] = who; Z[Y, X] = z
if NEAR != '-':
    # --- THE GLADIATOR's crest: feathers out of the ridge from brow to nape, each with its shadow; then his helm ---
    CR = [C(h) for h in ('21092c', '430e36', '771732', 'ac222f', 'd2362f', 'ed5f42', 'ff8a62', 'ffb898')]; cx, cy = 192.5, 157.0; N = 15
    for Y in range(126, 178):
        for X in range(160, 222):
            dx, dy = X + .5 - cx, cy - Y - .5; q_ = np.hypot(dx, dy); th = np.degrees(np.arctan2(dy, dx)) % 360
            if th < 30 or th > 228 or q_ < 8: continue
            t = (th - 30) / 198; R = np.interp(t, [0, .12, .30, .55, .80, 1], [13.5, 18.5, 23.5, 25, 23, 17]); f = (t * N) % 1; i_ = int(t * N); R -= 4.6 * abs(2 * f - 1) ** 1.4 + (i_ % 3 == 1) * 1.3
            if q_ > R: continue
            u = (q_ - 8) / (R - 8); v = 2.0 + 2.0 * u + 1.5 * np.cos(np.radians(th - 18)) + (f - .5) * 1.0 + (i_ % 2) * .5
            if f < .20 + .10 * (1 - u): v = .4 + 1.0 * u
            if u > .80 and f > .3: v += .7
            P.dot(X, Y, CR[int(np.clip(round(v), 0, 7))]); a_, b_ = P.at(X, Y); WHO[b_, a_] = 2; Z[b_, a_] = 8.2
    G = dict(zip('ABCDEFGWc', map(rgb, ['21092c', '40203a', '5d3339', '8e5835', 'c08b46', 'e7bf6f', 'fcefc0', 'ffffff', '8af4f4'])))
    put(183, 148, ['.......CDDEEEE......', '.....BCDDEEEEFFF....', '....BCCDDEEEEFFFF...', '...BBCCDDDEEEFFFFG..', '...BCCDDDEEEEFFFFFG.', '..BBCCDDDEEEEFFFFFG.', '..BBCCDDEEEEEFFFFFFG', '..BBCDDEEFFFFFFGGGGGG', '..BBCCDDDDDDEEEEEFFFG', '..BBBCCAAAAAAAAAAAAD.', '...BBCDAAAAAAAWcAAA..', '...BBCDDDEEAAAAAFF...', '...BBCCDDEEEFAAFFG...', '....BCCDDEEEFAAFFG...', '....BBCCDDEEFFAFF....', '.....BCCDDEEEFAFF....', '......BCCDDEEEFF.....', '.......BBCCDDEE......', '.........BBCCD.......'], G, 2, 7.9)
    # --- THE CANNONEER's face: on his back, the bandana down over his eyes, his mouth open, the beard in the air ---
    B = {**dict(zip('abcdef', map(rgb, ['ffdfb0', 'f8c892', 'e29a66', 'c26c4c', '93404a', '5a2440']))), **dict(zip('123456', map(rgb, ['2a1428', '402028', '60342c', '865034', 'b07848', 'cc9860']))), **dict(zip('utsrq', map(rgb, ['ff8e60', 'ff7048', 'd83a30', '9c2434', '64143a']))), 'k': rgb('12081c')}
    put(81 if TALL else 55, 183, ['..........aa............', '.........aabb...........', '.........abbc...........', '.....uuu.bbcd.55...56...', '...uuttttabcd4555k65554.', '..uutttttsbcde45kkk5554.', '.uttttttssrcde445kk55443', '.utttttsssrcdde44k554433', 'uttttttsssrrdde3445544332', 'uttttssssrrrddeee34444332', 'ttttssssrrqcdeeee33444322', '.ttsssrrrrqddeeef3333322.', '.tssssrrrqqdeeeeff333322.', '..sssrrrqq.deeeeff33222..', '..ssrrrqq..deeeeeff222...', '...srrqq...deeeeeff......', '....rqq.....eeeeeff......', '.....q......eeeeefff.....'], B, 1, 8.9)
    # --- THE BRAWLER's face: brows up, eyes wide, his mouth wide open in the white of the beard ---
    F = {**dict(zip('abcdefg', map(rgb, ['ffe6bc', 'f7c48c', 'e0935f', 'c67048', 'a85440', '843a3a', '582238']))), **dict(zip('12345', map(rgb, ['5c5874', '8a8498', 'aeacb0', 'd8d5cc', 'fafaf4']))), **dict(zip('rstu', map(rgb, ['7e1c2e', 'c6332a', 'e6563a', 'f8784e']))), 'k': rgb('1e1024'), 'w': rgb('fffaf0'), 'm': rgb('9c2434')}
    put(278, 143, ['.....2344432...', '...23444344322.', '..2344444333221', '..2344433322211', '.uuuttttsssssrr', '.uuutttttssssrr', '.uutttttsssssrr', '..4434bc4344efg', '..bcbbbcbbcdefg', '..wkcbbcwkwdefg', '.awwcbccwwcdeef', 'aabbcbccdccdff.', 'aaabccdccdddff.', '.bc343333cddeg.', '..3kkkkkk3dee..', '..bkkmmkkcdef..', '..bdkkkk3cdeg..', '...c3443cdef...', '....3443def....', '....2333e......', '.....223.......'], F, 4, 8.8)
    # --- THE NECROMANCER's MANTLE: great raven feathers, violet over blue; each a rib, one vane in the dark, a pale tip, its own dark line ---
    ARM = WHO == 7; WHO[ARM] = 5; ARM[:P.at(0, 158)[1]] = False  # (the arm with the flame: from the elbow down before the feathers, above it under them)
    def plume(p0, p1, p2, w, side, lit, dark, tip):
        """One feather from its root by way of p1 to its tip, w dots to each side; side 1: its right vane is the dark one."""
        t = np.linspace(0, 1, 90); bx, by = ((1 - t) ** 2 * a + 2 * t * (1 - t) * b + t * t * c for a, b, c in zip(p0, p1, p2)); dx, dy = np.gradient(bx), np.gradient(by); ln = np.hypot(dx, dy) + 1e-9
        for Y in range(int(by.min() - 3), int(by.max() + 4)):
            for X in range(int(bx.min() - w - 3), int(bx.max() + w + 4)):
                k = int(((bx - X - .5) ** 2 + (by - Y - .5) ** 2).argmin()); u = ((X + .5 - bx[k]) * dy[k] - (Y + .5 - by[k]) * dx[k]) / ln[k]; q = t[k]; W = w * (.52 + .56 * np.sin(np.pi * min(1, q * .92 + .08))) * min(1, max(.02, (1 - q) / .36)) ** .74
                if abs(u) > W + .95 or np.hypot(X + .5 - bx[k], Y + .5 - by[k]) > abs(u) + .9: continue
                a_, b_ = P.at(X, Y)
                if ARM[b_, a_]: continue
                if abs(u) > W: c = '0c0a20'
                elif q > .85 and W < w * .72: c = tip[0 if u * side < .3 else 1]
                elif abs(u) < .55 and q < .80: c = lit[2]
                elif u * side > 0: c = dark[1] if (q * 9 + abs(u) * .30) % 1 < .30 and abs(u) > 1.5 else dark[0]
                else: c = lit[2] if (q * 7 + abs(u) * .34) % 1 < .16 and abs(u) > W * .5 else lit[1] if abs(u) > W - 1.6 else lit[0]
                P.dot(X, Y, c); WHO[b_, a_] = 5; Z[b_, a_] = 8.75
    VI = (('6150ac', '7a68c4', '3a2a7c'), ('1f1f52', '2a2868'), ('b4b0e6', '7c74c2')); VW = (('6a50a4', '8a68b4', '3c2872'), ('241d50', '302660'), ('c4b0dc', '8a78b8')); BL = (('385094', '4868b4', '24346e'), ('182048', '20295a'), ('94b0e0', '5c7cc0')); BD = (('2c3f7c', '385094', '1c2858'), ('141a3c', '1b2250'), ('7c9ad0', '4c68a8')); CO = (('2a2c68', '3a3a80', '1a1c48'), ('12132e', '191a3e'), ('6a68b0', '40408a'))
    for q in (((342, 156), (333, 171), (328, 189), 4.8, 1, *BD), ((362, 157), (367, 171), (371, 190), 4.6, -1, *BD), ((346, 158), (339, 180), (336, 203), 5.2, -1, *BL), ((358, 158), (360, 182), (361, 205), 5.0, -1, *BD), ((352, 158), (350, 186), (347, 212), 5.6, 1, *BL), ((347, 155), (343, 170), (341, 187), 4.8, 1, *BD), ((360, 156), (363, 168), (364, 183), 4.6, -1, *BL), ((354, 156), (354, 172), (354, 190), 5.0, -1, *BL),
              ((345, 139), (334, 148), (331, 167), 5.0, 1, *VW), ((360, 139), (368, 146), (371, 160), 4.8, -1, *VI), ((348, 138), (341, 154), (340, 174), 5.6, 1, *VW), ((357, 138), (361, 153), (361, 172), 5.4, -1, *VI), ((352, 138), (351, 156), (350, 179), 5.8, 1, *VI),
              ((347, 135), (339, 139), (336, 149), 3.6, 1, *CO), ((358, 135), (365, 139), (368, 148), 3.6, -1, *CO), ((350, 135), (345, 142), (344, 153), 3.8, 1, *CO), ((355, 135), (358, 143), (358, 153), 3.8, -1, *CO)): plume(*q)
    # (her head from behind: black hair, close and round, down into the mantle)
    put(345, 117, ['....kkkkkk....', '..kkjjjjkkkk..', '.kkjhhhjjkkkk.', '.kjhhHhhjkkkk.', 'kkjhHhjjkkkjkk', 'kkjhhjkkkkkjhk', 'kkjjjkkkkkjhhk', 'kkkkkkkkkkjhkk', 'kkkkkkkkkkjjkk', 'kkkkkkkkkkkkkk', '.kkkkkkkkkkkkk', '.kkjkkkkkkkkk.', '.kkjjkkkkjkkk.', '..kkjkkkkjkk..', '..kkjkkkjjkk..', '...kkkkkjkk...', '...kkkkkkkk...', '....kkkkkk....'], {'k': C('0e0b22'), 'j': C('1c1a3c'), 'h': C('34345e'), 'H': C('5c5c8a')}, 5, 8.7)
    # --- THE NECROMANCER's wheel of bone, half a one, seen from behind and a little from the side: warm toward the fire, white toward the moon ---
    WX, WY = 351, 124
    def bone(x, y, c): P.dot(x, y, c); X, Y = P.at(x, y); WHO[Y, X] = 5; Z[Y, X] = 8.6
    def tone(a): return ('f2ecdc', 'c8bcb8') if a < 62 else ('e6dcd0', 'a89a9c') if a < 104 else ('dcc4a4', '9a7c74') if a < 142 else ('e8bc88', 'a4745c')
    ring = [(a, 13.0 - 1.5 * abs(np.sin(np.radians(a * 6)))) for a in range(-18, 199, 3)]; at_ = lambda a, r_: (WX + r_ * .70 * np.cos(np.radians(a)), WY - r_ * np.sin(np.radians(a)))
    dots = []
    for (a0, r0), (a1, r1) in zip(ring, ring[1:]):
        (x0, y0), (x1, y1) = at_(a0, r0), at_(a1, r1)
        for i in range(5): dots.append((round(x0 + (x1 - x0) * i / 4), round(y0 + (y1 - y0) * i / 4), a0, 0))
    for k in range(7):
        a_ = k * 30; end = 21 if k == 3 else 18.5
        for i in range(60): r_ = 4.5 + (end - 4.5) * i / 59; x_, y_ = at_(a_, r_); dots.append((round(x_), round(y_), a_, r_))
    for x_, y_, a_, r_ in dots: bone(x_ + (0 if a_ == 90 else 1 if a_ < 90 else -1) * 0, y_ + 1, tone(a_)[1])
    for x_, y_, a_, r_ in dots: bone(x_, y_, tone(a_)[0])
    for a_ in (-18, 198): x_, y_ = at_(a_, 13); [bone(round(x_) + i, round(y_) + j, tone(a_)[0 if j < 1 else 1]) for i in (0, 1) for j in (0, 1)]
    for j, row in enumerate(('.c.', 'cwc', 'cwc', '.c.')):
        for i, ch in enumerate(row):
            if ch != '.': bone(WX - 1 + i, WY - 25 + j, '5ce8ee' if ch == 'c' else 'ffffff')
    # --- the raven's skull at the scythe's head, its beak along the root of the blade ---
    RV = dict(zip('abcde', map(rgb, ['fffae8', 'f4e8c4', 'e0c898', 'a8866a', '5e423e']))); RV['k'] = rgb('140c22')
    put(358, 83, ['....bbbbb.............', '..bbaaaabbcc..........', '.bbaaaabbbbccc........', '.baaaabkkkbbbbbccc....', 'bbaaabbkkkkbaabbbbccd.', 'bbbaabbkkkbbbbbbccccdd', 'cbbbbbbbkbbccddddd..de', 'ccbbbbbbccccd.........', '.ccbbbcccdd...........', '..dcccddd.............', '....eedd..............'], RV, 5, 8.55)
    # --- the washing: three odd socks on strings from the scythe, by the warmth (well apart, no two alike, or they read as a flag) ---
    K = dict(zip('aAsScCgGvVph', map(rgb, ['e0a83c', 'a06a28', '7a4a2c', '54301f', 'f0e6d0', 'b8a8a0', '4ea276', '27604e', '9a80cc', '5c4a94', 'e8c890', '141a44']))); K['k'] = rgb('c8bcc0')
    put(369, 95, ['.k.....', '.k.....', 'aaaA...', 'sssS...', 'aaaA...', 'sssS...', 'aaaA...', 'sssSA..', '.aaaaA.', '.aaaaaA', '..AAAA.'], K, 0, 8.7)
    put(379, 97, ['.k.....', '.k.....', 'cccC...', 'cccC...', 'gggG...', 'gggG...', 'gggG...', 'ggggG..', '.ggggG.', '.gggggG', '..GGGG.'], K, 0, 8.7)
    put(389, 104, ['.k.....', '.k.....', 'vvvV...', 'vvvV...', 'vppV...', 'vppV...', 'vvvV...', 'vvvvV..', '.vvvvV.', '.vvhhvV', '..VVVV.'], K, 0, 8.7)
    for x_, y_, c in ((360, 121, '948688'), (361, 122, 'd6ccc0'), (361, 123, 'f2ecdc'), (360, 123, 'b4a8a0'), (361, 124, 'f2ecdc'), (362, 125, 'f2ecdc'), (361, 125, 'd6ccc0'), (361, 126, 'd6ccc0'), (360, 126, '948688'), (361, 127, 'b4a8a0'), (360, 128, 'b4a8a0'), (360, 129, '948688'), (359, 124, '6a5a66'), (359, 127, '6a5a66')): P.dot(x_, y_, c)
    for w_ in (1, 2, 4, 5): P.rim(w_, '28dcf0', .46)
    P.rim(3, '0b0a1e', .8)  # (the name's own dark line)
    # --- sparks: off the whetstone, off the fire ---
    for x_, y_, c in ((214, 181, 'fffbe0'), (216, 184, 'ffe88c'), (213, 185, 'ffc84c'), (218, 187, 'fb7a1c'), (215, 189, 'fb7a1c'), (219, 183, 'ffe88c'), (221, 189, 'd84416'), (212, 188, 'ffa22c')): P.dot(x_, y_, c)
    for i in range(34):
        t = random.random() ** .8; x_ = 234 + (random.random() - .5) * 16 * (.4 + t * 2.4) + 16 * t * t; y_ = 180 - 92 * t; c = ['fff0a8', 'ffc84c', 'fb7a1c', 'd84416', '8e2c26'][min(4, int(t * 5))]; P.dot(x_, y_, c)
        if t < .4 and i % 2: P.dot(x_, y_ + 1, 'fb7a1c')
# --- ROUND THE MOON: she is a good deal further off than she looks. Grey and furred, pale flecks in bands, feathers for feelers ---
MO = {'d': rgb('2a2446'), 'm': rgb('5a5280'), 'f': rgb('6e6692'), 'p': rgb('d2c8d6'), 'h': rgb('3a335c'), 'b': rgb('1e1836'), 'w': rgb('9a8ea8'), 'W': rgb('ece2dc'), 'a': rgb('c88aa6'), 'A': rgb('f0c4d0')}
HALF = ['.....A...........', '....aa.....mmmm..', '...Aa....mmdddpm.', '..aa...mmddffdddm', '.Aa..mmdddfppfddm', 'wa.mmdddddfpfddpm', 'WwmdddfdddffdddmM', 'Wwwddfpfddddddfm.', 'WWwdddfddfddfdpm.', 'WwwbdddddfpfdddmM', 'wwbbddfddddfdpm..', 'bwbddfpfdddddmm..', 'wbbdddfdddpmm....', 'bbbddddddmm......', 'wbdhhhhddm.......', 'bbdhfhhhhpm......', 'wbdhhfpfhhdm.....', 'bbdhhhfhhhpm.....', 'wb.dhhhhhhm......', 'bb..dhfhpm.......', 'wb...mmmm........', 'b................', 'b................']
MCX, MCY = MX + 27, MY - 15
for j, row in enumerate(HALF):
    for i, ch in enumerate(row):
        for sd in ((1,) if i == 0 else (1, -1)):
            if ch in MO: X = i * sd; lift = 1.0 if sd > 0 else .82; P.dot(MCX + round(X * lift), MCY + round((j - 10) * .92 - X * .20), MO[ch])
P.out().save(OUT)
