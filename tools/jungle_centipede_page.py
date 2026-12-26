#!/usr/bin/env python3
# THE FIRST PAGE OF THE GIANT CENTIPEDE:  jungle_centipede_page.py <cut-outs: tools/jungle_centipede_look.ts> <a picture of the running game> <out.jpg>      its four sides four times enlarged, its bite in five, and it in the jungle twice enlarged
import json, sys
from PIL import Image, ImageDraw, ImageFont
D, game, out = sys.argv[1:4]; W = 2532; G = (121, 142, 82); INK = (30, 40, 34)
F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
def row(names, k, h, foot, words=None):
    c = W // len(names); o = Image.new('RGBA', (W // k + 1, h), G + (255,))
    for turn in (0, 1):  # (all their shades first)
        for i, n in enumerate(names):
            j = json.load(open(f'{D}/{n}.json')); a = Image.open(f'{D}/{n}.png').convert('RGBA'); s = Image.open(f'{D}/{n}_shade.png').convert('RGBA'); x = int((i + 0.5) * c / k); mid = a.width // 2 - j['ax']
            q, ax, ay = (s, j['sx'], j['sy']) if not turn else (a, j['ax'], j['ay']); L = Image.new('RGBA', o.size); L.paste(q, (x - mid - ax, foot - ay)); o.alpha_composite(L)
    return o.resize((o.width * k, o.height * k), 0).crop((0, 0, W, h * k)).convert('RGB')
A = row([f'stands_{i}' for i in range(4)], 4, 160, 122); B = row([f'bite_{i}' for i in range(5)], 4, 160, 110); C = Image.open(game).convert('RGB'); C = C.resize((C.width * 2, C.height * 2), 0)
top = 96; page = Image.new('RGB', (W, 3 * top + A.height + B.height + C.height), (232, 226, 204)); d = ImageDraw.Draw(page); y = 0
for name, im in (('The giant centipede', A), ('Its bite', B), ('In the jungle', C)):
    d.text((36, y + 20), name, font=F(46), fill=INK); y += top; page.paste(im, (0, y)); y += im.height
page.save(out, quality=92); print(page.size)
