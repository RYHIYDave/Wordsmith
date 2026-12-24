#!/usr/bin/env python3
# THE PAIR'S FIGHT, DRAWN: the panels of tools/pair_fight_drawn.ts laid out with their lines:  python3 tools/pair_fight_drawn.py <panels' dir> <out.png>
import sys
from PIL import Image, ImageDraw, ImageFont
D, OUT = sys.argv[1], sys.argv[2]
F = lambda n, b=False: ImageFont.truetype(f"/usr/share/fonts/truetype/liberation/LiberationSans{'-Bold' if b else '-Regular'}.ttf", n)
ROWS = [
 ("1  SNIP", "The Scraper's plain blow, half of all they do. YOU WORK OUT: each cut opens the side its claw came from. Go in there.",
  ["One shear goes back: left or right.", "It darts out and shuts.", "Slip in on the side it came from and strike."]),
 ("2  HEM", "The Quill sews the ground toward you, then pulls. YOU WORK OUT: be on the other side of the thread before she pulls.",
  ["Needle in, needle out: every hole is a stab.", "She stops and takes up the thread. Step across it now.", "The thread snaps tight and drags you to her."]),
 ("3  THE SHEET COMES DOWN", "He cuts the line and the wet sheet drops. YOU WORK OUT: stand by her, and it falls on her instead.",
  ["The rope is cut. Its shadow is over you.", "Under it: only their shadows, coming. Strike to tear out.", "Or it falls on her, and she stumbles about blind."]),
 ("4  THE NET", "They run at you with a sheet between them. YOU WORK OUT: the old patch is thin. Run at it, not away.",
  ["Each has an end. The patch is the way out.", "Through the patch. (Caught: wrapped up and thrown.)", "Missed, they run into each other, tied in their own sheet."]),
 ("5  SHE SEWS YOUR SHADOW DOWN", "You can turn and strike, but not walk. YOU WORK OUT: let the Scraper snap at you. His shears cut the thread.",
  ["The needle comes for your shadow, not for you.", "Sewn fast. Here come the shears.", "He misses you and cuts you loose."]),
 ("6  HE CUTS THE GROUND", "The hall is cut in two for a while. YOU WORK OUT: leave him on the far side, and wait where she must come to darn it.",
  ["Shears down, he runs, and the ground opens like cloth.", "It gapes. Nobody walks across.", "She darns it shut with her back to you."]),
 ("7  THE ONE THAT IS LEFT", "takes up the other's tool, clumsy and furious. YOU CHOOSE which of them you fight last.",
  ["He fell first: the heron with the shears.", "She fell first: the lobster with the needle.", "The end: his dye runs out of him, she comes undone."]),
]
FOOT = ['1b', '2c', '3a', '4a', '5b', '6a', '7a']
W, PW, PH, GAP = 2400, 792, 316, 12
img = Image.new('RGB', (W, 64 + len(ROWS) * 388 + 204), (24, 18, 44)); d = ImageDraw.Draw(img)
def text(x, y, s, f, c, most):
    n = f.size
    while d.textlength(s, font=f) > most and n > 12: n -= 1; f = F(n, 'Bold' in f.path)
    if n < f.size: print('smaller', s)
    if n < 24: print('SMALL', n, s)
    d.text((x, y), s, font=f, fill=c)
text(14, 10, "THE SCRAPER AND THE QUILL: THEIR FIGHT, DRAWN", F(40, True), (255, 240, 210), 1500)
d.text((W - 14, 22), "He cuts, she sews. Everything they do is that.", font=F(28), fill=(200, 190, 220), anchor='ra')
y = 64
for i, (head, what, lines) in enumerate(ROWS):
    f = F(28, True); d.text((14, y + 2), head, font=f, fill=(255, 196, 120)); x = 14 + d.textlength(head, font=f) + 20
    text(x, y + 3, what, F(27), (236, 230, 244), W - x - 12)
    for k, line in enumerate(lines):
        X = k * (PW + GAP); img.paste(Image.open(f"{D}/{i + 1}{'abc'[k]}.png").convert('RGB').resize((PW, PH), Image.NEAREST), (X, y + 36))
        text(X + 10, y + 36 + PH + 2, line, F(27), (255, 255, 255), PW - 16)
    y += 388
d.rectangle((0, y + 4, W, y + 204), fill=(226, 214, 190))
for i, k in enumerate(FOOT):
    p = Image.open(f"{D}/{k}_dark.png").convert('RGBA').resize((338, 135), Image.LANCZOS); img.paste(p, (4 + i * 342, y + 24), p)
    d.text((14 + i * 342, y + 166), ROWS[i][0].split('  ')[0] + '  ' + ['snip', 'hem', 'the sheet', 'the net', 'your shadow', 'the ground', 'the one left'][i], font=F(26, True), fill=(40, 28, 60))
img.save(OUT, optimize=True); print(img.size)
