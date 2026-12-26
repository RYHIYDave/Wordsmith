"""RIGHT BEHIND YOU: what is drawn by hand over it. over2.py <pic2.raw> <out.png>"""
import sys, random
from draw import *
P = Page(sys.argv[1])
P.rim(2, 'c0386a', .55); P.rim(1, '28dcf0', .50); P.rim(3, '0b0a1e', .8)
# HER HAT's band of light, round the foot of the cone; the brim's lit edge
for x_, y_, c in ((411, 133, 'eafffc'), (412, 133, 'eafffc'), (412, 134, 'eafffc'), (413, 134, 'ffffff'), (413, 135, 'eafffc'), (414, 135, 'ffffff'), (415, 135, 'eafffc'), (414, 136, 'eafffc'), (415, 136, 'eafffc'), (416, 136, 'eafffc'), (416, 137, 'eafffc'), (417, 137, 'b8fff8'), (418, 137, 'b8fff8'), (418, 138, 'b8fff8'), (419, 138, 'b8fff8'), (419, 139, 'b8fff8'), (420, 139, '8ae4e0'), (421, 139, '8ae4e0'), (421, 140, '8ae4e0'), (422, 140, '8ae4e0'), (423, 141, '62c4ba'), (424, 141, '62c4ba'), (424, 142, '62c4ba'), (425, 142, '62c4ba'), (426, 143, '62c4ba'), (427, 143, '3c9ca4'), (427, 144, '3c9ca4'), (428, 145, '3c9ca4'), (429, 145, '2a7c90'), (430, 146, '2a7c90'), (431, 147, '1c5c78')): P.dot(x_, y_, c)
P.line([(394, 137), (396, 136)], 'd4acf4'); P.line([(397, 136), (408, 135)], 'cfa6f4')
# HER STAFF's crystal in the coins: long, cut in faces, a bar of steel across its foot; and what of its light the coins take
CB, CT = (408.5, 231.0), (372.5, 239.5); ln = np.hypot(CT[0] - CB[0], CT[1] - CB[1]); ux, uy = (CT[0] - CB[0]) / ln, (CT[1] - CB[1]) / ln; w = P.r['who'] == 0; yy, xx = np.mgrid[0:P.im.shape[0], 0:P.im.shape[1]]; xx, yy = xx - P.ox + .5, yy - P.oy + .5
d_ = np.hypot((xx - 392) * .72, yy - 236)
for lim, k in ((31, .20), (22, .36), (13, .54)):
    q = w & (d_ < lim) & (d_ >= {31: 22, 22: 13, 13: 0}[lim]) & (yy > 224) & (P.r['z'] < 7.4); g = (P.im[q] @ np.array([.30, .55, .15], np.float32) + 34) / 190; P.im[q] = P.im[q] * (1 - k) + np.minimum(255, g[:, None] * np.array(rgb('5cecf4'), np.float32)) * k
for Y in range(222, 248):
    for X in range(366, 416):
        a, b = X + .5 - CB[0], Y + .5 - CB[1]; t = (a * ux + b * uy) / ln; v = -a * uy + b * ux  # (v: across it, down is minus)
        bar = a * ux + b * uy - .075 * v * v + 1.2
        if abs(v) < 7.2 and abs(bar) < 1.35: P.dot(X, Y, 'f0f0ff' if v > 3 else 'c4c2ee' if v > -2 else '7674b0'); continue
        if abs(v) < 7.9 and abs(bar) < 2.2: P.dot(X, Y, '1c1840'); continue
        if t < .02 or t > 1: continue
        W = 2.9 + 3.1 * (t / .30) ** .8 if t < .30 else 6.0 * (1 - (t - .30) / .70) ** .92
        if abs(v) > W + .9: continue
        if abs(v) > W: P.dot(X, Y, '0b4a7c'); continue
        u = v / (W + .01); f = .10 + .55 * t  # (its faces: they run together at the point)
        P.dot(X, Y, 'eafffc' if u > .34 and t < .30 else 'ffffff' if .50 < u < .78 and t < .74 else 'b8fff8' if u > .34 else '0f8cb0' if u > .20 and t > .06 else '74f0f2' if u > -.30 else '18a8c4' if u > -.42 else '30d6e6' if t < .30 else '2cb8d0')
# HER FACE: chin up, dark eyes on the coin, thoroughly pleased; the pink hair parted over her brow, one side of it going down into the braid
MG = {**dict(zip('abcdefg', map(rgb, ['ffeacc', 'fdd2ae', 'f0b08e', 'd68a74', 'b46a58', '8a4a48', '5a2a3c']))), **dict(zip('123456', map(rgb, ['ff92ae', 'ee4a86', 'd02a70', '9c1a64', '660f52', '380a40']))), 'k': rgb('1a0c24'), 'w': rgb('fffaf0'), 'm': rgb('6e1838'), 'l': rgb('d4566a'), 'r': rgb('f0947e'), 'y': rgb('ffd868')}
P.stamp(396, 143, [
 '.......6655555555566........',
 '......654433333334456.......',
 '.....65432222222233345......',
 '.....5432211222122223345....',
 '....54321bb12221222223345...',
 '....4321abbb122212222223456.',
 '...5432abbbbc12221222222345.',
 '...432abbbbbcc12221222222345',
 '...42gfabbbbffgfc12221222234',
 '...3abbabbbbbbbbgc1222122233',
 '....kkkabbbkkkkkcc1222212223',
 '....kykabbkkykwwkcc122221223',
 '....akkabbbkkkkwbcd122222123',
 '...abbbabbbbkkkgbcd122222122',
 '.aabbbbbbrrbbbbbbcdd12222232',
 '.abbbcbbbrrrrbbbbccd32222323',
 '..ddecbbbbrrbbgbbccde3222334',
 '.....bbbbbbbbbgbbccde4322344',
 '....lmwwwwwwmgbbbccde543334.',
 '.....lmmmmmmlbbbccdde.5434..',
 '.....bblllllbbbbccdde..54...',
 '.....abbbbbbbbbccddee.......',
 '.....abbbbbbbbccddee........',
 '......bbbbbbbccddee.........',
 '.......cccccddddee..........',
 '........ddddddeef...........',
 '.........eeeeeff............',
 '..........ffff..............'], MG)
# (what is seen between chin and braid: the cape's collar, in shade)
for y_, x0, x1 in ((163, 416, 417), (164, 415, 417), (165, 414, 417), (166, 413, 417), (167, 412, 417), (168, 411, 416), (169, 411, 416), (170, 409, 416), (171, 410, 416), (172, 411, 416), (173, 412, 416), (174, 413, 416), (175, 414, 416)):
    for x_ in range(x0, x1 + 1): P.dot(x_, y_, ('0e2342', '113354', '145670', '187c8c', '113354', '145670')[(x_ + y_ // 3) % 6])
# HER OTHER HAND, at rest on her belt
P.stamp(371, 192, [
 '.......cbbbbc...',
 '.....cbbbbbbbcd.',
 '...cbbbbbbbbccde',
 '..bbbcbbbbbbccde',
 '.bbbccbbcbbbcdde',
 '.abbdabbcbbcccde',
 'babdabbdabbccdde',
 'bbcdabcdabccddef',
 'cbd.bbdabbccdef.',
 'dd..bcdabccdeef.',
 '....dd.bbcddef..',
 '.......cddeef...',
 '........eeff....'], MG)
# THE HAND: thumb and first finger hold the coin, the others stand off, the little one furthest
HAND = [
 '.....................cb',
 '..................b..db',
 '...............b.cb.dce',
 '..............cb.cbdbe.',
 '...........b..cbdbcebe.',
 '..........cb..dbcbdbe..',
 '..........bbc.dbebcbf..',
 '...........abcdcedbe...',
 '....ab.....abcccccdf...',
 '....aab...cabbccddef...',
 '.....aabbbaabbccddeg...',
 '......abbbbbbccddeeg...',
 '.......cbbbbbccdeef....',
 '........bbbbccddeefg...',
 '.........bbbbccddeeg...',
 '..........bbbbccddeeg..']
WX, WY = 371, 144  # (her wrist: pic2.cpp tells it)
P.stamp(WX - 18, WY - 21, HAND, BASE)
COIN = ['....oppo....', '..oqstssqo..', '.oqtuuutsqo.', '.qtuutssuqp.', 'oquutsqstqpo', 'psuusqqqssqp', 'psuutsqqsspp', 'oqtuutsstqpo', '.qstuuuusqp.', '.oqsttssqqo.', '..opqqqqpo..', '....oppo....']
P.stamp(WX - 18, WY - 25, COIN, GOLD)
# (its glint: a star, four long arms, thin)
for i in range(1, 8): 
    k = [1, 1, .9, .75, .5, .32, .18][i - 1]
    for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)): P.dot(WX - 15 + a * i, WY - 22 + b * i, 'fff6c8', k)
for a in (-1, 0, 1):
    for b in (-1, 0, 1): P.dot(WX - 15 + a, WY - 22 + b, 'fffdf0', 1 if a * b == 0 else .6)
for a, b in ((2, 2), (-2, 2), (2, -2), (-2, -2)): P.dot(WX - 15 + a, WY - 22 + b, 'ffe9a0', .35)
# sparks off his fire
random.seed(5)
for i in range(16):
    t = random.random(); x = 261 + 26 * (random.random() - .5) * (.4 + t * 1.5) - 9 * t; y = 178 - 66 * t; c = ['ffe88c', 'ffa22c', 'fb7a1c', 'd84416'][min(3, int(t * 4))]; P.dot(x, y, c)
    if t < .45 and i % 2: P.dot(x, y + 1, 'ffa22c')
P.out().save(sys.argv[2])
