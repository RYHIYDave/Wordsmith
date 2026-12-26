#!/usr/bin/env python3
"""WHAT IS SEEN IN THE PORTAL'S LIGHT, cut out of the game's own pictures: tools/portal_views/<floor>.png, as large as the wheel's opening (110 x 144), not yet graded (tools/portal_shared.ts does that).
   python3 tools/portal_views.py <dir>      <dir>/<floor>.png: each floor bare, from the spot below:
   godot ... -- --only=portal --part=floors --portal=1 --townanew=1 --placesanew=all --shots=<dir> --phone=1266x585 --touch=1 "--spots=1:86,78|2|3:boss|4:62,100|6|7:boss|8|11:30.5,55|12|13:75,58|14:boss|17|18|19"
   Each is THE thing of its place, large, drawn half as big as he will walk past it (or a third: `s`); for every dot the one most of its four (nine) dots are of.
   8, 9 AND THE LAMP OF 14 ARE DRAWN: tools/portal_views_drawn.ts, after this one. 21 and 22, new places, are cut from their stills: 21.png is art/chieftain-page's docs/audit/2026-12-25/chieftain-jungle/stills/1_hall.png,
   22.png is art/wolf-page's docs/audit/2026-12-25/wolf-ice/1_hall.png;
   23.png is art/chained-shore's floor 3 (--only=chainedshore --chainedshore=1), its clouds closed (ship_shore.gd `dusk` 0.75) but for the pale break of
   light on the sea (that as it is before they close), the eye on tile 34, 21, nobody there; and its one lamp gleams in the wet sand under it (`GLEAM`)."""
import os, sys
import numpy as np
from PIL import Image
W, H = 110, 144
# floor: (the middle of what is cut out of its picture, one dot for so many, what it is)
VIEWS = {1: (975, 320, 2, 'the gold king on his tomb, in the shade of the bars'), 2: (774, 330, 2, 'the gallows'), 3: (1140, 380, 2, "the Stoker's fire"), 4: (641, 279, 3, 'the great candle wheel of bones'),
         6: (968, 146, 1, 'the giant half cut out of the rock'), 7: (496, 335, 2, 'the nest over the clouds'), 10: (572, 168, 2, 'the drowned tree in the gold water'),
         11: (612, 186, 2, 'a stall under lit windows'), 12: (572, 350, 2, 'the drowned castle of the fountain'), 13: (359, 250, 2, 'the river of three inks'), 14: (824, 178, 2, "the lamp over the physician's floor"),
         16: (690, 160, 2, 'the swans over their fountain'), 17: (515, 170, 2, 'the lady at the green window'), 18: (750, 180, 2, 'the crowned one in the mirror'), 19: (525, 185, 2, 'the kneeling knights in the gold light'),
         21: (712, 146, 2, "the jungle: the troll's head of stone"), 22: (642, 131, 2, 'the frozen fall over its lake'),
         23: (655, 279, 4, 'the wreck with one lit window, the storm sea behind it, wet sand before it')}
# (seen the other way round, as in a glass: so the sea lies where the round is high and the wet sand where it is low)
TURNED = {23}
GLEAM = {23: [(51, 121, 7, 1), (55, 119, 3, 2), (48, 124, 5, 0), (57, 123, 8, 1), (53, 126, 9, 2), (60, 128, 5, 0), (55, 130, 7, 1), (63, 125, 4, 0), (58, 133, 8, 0), (62, 131, 4, 1)]}   # (x, y, how long, how bright)
GOLD = [(176, 104, 78), (226, 150, 84), (255, 206, 122)]
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'portal_views')
for f, (cx, cy, s, _) in VIEWS.items():
    p = f'{sys.argv[1]}/{f}.png'
    if not os.path.exists(p): print('left as it is:', f); continue
    a = np.array(Image.open(p).convert('RGB')); o = np.zeros((H, W, 3), np.uint8)
    if f in TURNED: a = a[:, ::-1]; cx = a.shape[1] - cx
    for y in range(H):
        for x in range(W):
            Y, X = min(a.shape[0] - s, max(0, cy + (y - H // 2) * s)), min(a.shape[1] - s, max(0, cx + (x - W // 2) * s)); q = a[Y:Y + s, X:X + s].reshape(-1, 3)   # (at the picture's own edge its last dots go on)
            u, n = np.unique(q, axis=0, return_counts=True); o[y, x] = u[(n * 1000 - np.abs(u - q.mean(0)).sum(1)).argmax()]
    for x, y, n, k in GLEAM.get(f, []): o[y, x:x + n] = GOLD[k]
    Image.fromarray(o).save(f'{OUT}/{f}.png'); print(f, 'cut')
