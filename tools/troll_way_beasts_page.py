#!/usr/bin/env python3
"""THE FOUR BEASTS of the way to the Troll Chieftain on one page, 2400 wide:
   python3 tools/troll_way_beasts_page.py <dir of tools/troll_way_beasts_look.ts> <still of the running game, the hero in its middle> <the camp's bare ground, 1:1> <out.jpg>"""
import base64, io, json, os, subprocess, sys, tempfile
from PIL import Image
D, still, ground, out = sys.argv[1:5]
W = 2400
def uri(im, q=93):
    b = io.BytesIO(); im.convert('RGB').save(b, 'JPEG', quality=q, subsampling=0); return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()
def beast(n, k):
    a = json.load(open(f'{D}/at_{n}.json')); return (Image.open(f'{D}/{n}_{k}.png').convert('RGBA'), a[str(k)], Image.open(f'{D}/{n}_{k}_shade.png').convert('RGBA'), a[f'{k}s'])
def old(n, i):
    q = json.load(open(f'godot/assets/monsters/{n}.json')); f = q['frames'][i]; p = q['parts'][f[5]]
    im = Image.open(f"godot/assets/monsters/{q['sheets'][f[0]]}").convert('RGBA').crop((f[1], f[2], f[1] + f[3], f[2] + f[4])); return (im, (p['ax'] * 2, p['ay'] * 2), None, None)
def darken(bg, m, at):
    x, y = at; dark = Image.new('RGB', bg.size); a = m.split()[3].point(lambda v: 150 if v else 0); mask = Image.new('L', bg.size, 0); mask.paste(a, (x, y)); return Image.composite(Image.eval(bg, lambda v: v * 38 // 100), bg, mask)
def oval(w):
    m = Image.new('RGBA', (w, w // 3)); 
    for y in range(m.height):
        for x in range(w):
            if ((x - w / 2) / (w / 2)) ** 2 + ((y - m.height / 2) / (m.height / 2)) ** 2 < 1: m.putpixel((x, y), (0, 0, 0, 255))
    return m
def lay(bg, L):
    """[figure, foot on the picture]: shades first, then figures by depth."""
    for (im, a, sh, b), (x, y) in L:
        bg = darken(bg, sh, (x - b[0], y - b[1])) if sh else darken(bg, oval(im.width // 2), (x - im.width // 4, y - im.width // 12))
    for (im, a, sh, b), (x, y) in sorted(L, key=lambda q: q[1][1]): bg.paste(im, (x - a[0], y - a[1]), im)
    return bg
# --- in the place, true size against the hero, twice enlarged
S0 = Image.open(still).convert('RGB'); cx, cy = S0.width // 2, S0.height // 2
three = [(old('brute4', 60), (cx - 128, cy + 86)), (old('centipede', 0), (cx + 236, cy + 96)), (old('skeleton', 0), (cx + 300, cy - 74))]
new = [(beast('turtle', 0), (cx - 340, cy + 46)), (beast('monkey', 1), (cx + 84, cy - 52)), (beast('finback', 0), (cx + 196, cy - 14)), (beast('hunter', 1), (cx + 76, cy + 112))]
P = lay(S0, three + new); x0, y0, ww, hh = cx - 600, cy - 215, 1200, 430
place = P.crop((x0, y0, x0 + ww, y0 + hh)).resize((W, hh * 2), Image.NEAREST)
G = Image.open(ground).convert('RGB')
def card(n, w, h, feet, k=5):
    """`n` from its two front sides on the camp's own ground, `k` times enlarged."""
    g = G.crop((0, 0, w // k, h // k)); return lay(g, [(beast(n, i), f) for i, f in enumerate(feet)]).resize((w // k * k, h // k * k), Image.NEAREST)
C = {'monkey': card('monkey', 1155, 640, [(66, 100), (168, 102)]), 'finback': card('finback', 1155, 640, [(60, 94), (160, 100)]), 'hunter': card('hunter', 900, 800, [(50, 138), (130, 140)]), 'turtle': card('turtle', 2330, 1120, [(120, 178), (345, 178)])}
# --- as flat dark shapes, true size against the hero, three times enlarged
k = 2; sh = Image.new('RGB', (1410 // k, 800 // k), (206, 205, 178)); x = 22
for n, q in [('b', old('brute4', 60)), ('monkey', beast('monkey_alone', 1)), ('finback', beast('finback', 0)), ('hunter', beast('hunter', 0)), ('monkey', beast('monkey_alone', 0)), ('turtle', beast('turtle', 1))]:
    im = q[0].crop(q[0].getbbox()); flat = Image.new('RGBA', im.size, (24, 26, 38, 255)); sh.paste(flat, (x, 318 - im.height), im.split()[3].point(lambda v: 255 if v > 200 else 0)); x += im.width + 16
sh = sh.resize((sh.width * k, sh.height * k), Image.NEAREST)
def pin(t, x, y, new=True): return f'<div class="pin {"n" if new else ""}" style="left:{(x - x0) * 2}px;top:{(y - y0) * 2}px">{t}</div>'
pins = pin('Monkey', cx + 84, cy - 26) + pin('Finback', cx + 206, cy + 8) + pin('Troll hunter', cx + 76, cy + 130) + pin('Old turtle', cx - 340, cy + 104) + pin('Brute', cx - 118, cy + 104, 0) + pin('Centipede', cx + 262, cy + 128, 0) + pin('Skeleton', cx + 300, cy - 58, 0)
def block(n, title, size, text, w): return f'<div class=card style="width:{w}px"><img src="{uri(C[n])}"><div class=t><h2>{title}</h2><i>{size}</i></div><p>{text}</p></div>'
html = f'''<!doctype html><meta charset=utf8><style>*{{box-sizing:border-box;margin:0}} body{{width:{W}px;background:#10201f;color:#f0ead6;font-family:Inter,sans-serif;padding-bottom:36px}}
h1{{font-size:84px;font-weight:800;letter-spacing:-1px;padding:40px 36px 6px}} .sub{{font-size:36px;line-height:1.35;padding:0 38px 28px;max-width:2100px}} .place{{position:relative;width:{W}px;height:{hh * 2}px}} .place img{{display:block;image-rendering:pixelated}}
.pin{{position:absolute;transform:translateX(-50%);background:#0d1a1be0;border-radius:8px;padding:6px 16px;font-size:28px;font-weight:600;white-space:nowrap;color:#cfc9b6}} .pin.n{{background:#f2b84e;color:#1c1a18}}
.row{{display:flex;gap:20px;padding:24px 35px 0;align-items:stretch}} .card{{background:#1b302e;border-radius:14px;overflow:hidden;padding-bottom:24px}} .card img{{display:block;width:100%}} .t{{display:flex;align-items:baseline;gap:20px;padding:18px 26px 4px}} h2{{font-size:48px}} i{{font-style:normal;color:#f2b84e;font-size:32px;font-weight:600}} p{{font-size:32px;line-height:1.4;padding:0 26px}}
</style><h1>Who lives in the trolls' jungle</h1><div class=sub>Four new ones, standing. In the place itself, beside the hero, a brute, a centipede and a skeleton; below, each from its two front sides, five times enlarged. They do not move yet. Drawn anew: the monkey, and the tree on the turtle's back.</div>
<div class=place><img src="{uri(place)}">{pins}</div>
<div class=row>{block('monkey', 'The monkey', 'small', "A thief. It sits up high, throws whatever it has found, skulls, fruit, hot coals, and laughs. Hit what it sits on and it comes down.", 1155)}{block('finback', 'The finback', 'small', 'In the high grass one sees only the sail, cutting through like a shark. It circles, turns in, leaps. Out on bare ground it is clumsy.', 1155)}</div>
<div class=row>{block('hunter', 'The troll hunter', 'medium', 'Lean, bent and quiet, all that the brute is not. Throws a wide, slow net: swipe yourself free. Then comes the hook.', 900)}<div class=card style="width:1410px"><img src="{uri(sh)}"><div class=t><h2>As flat shapes</h2></div><p>The brute, then the new ones, as the eye catches them in a crowd: nothing but the outline, the monkey without its stone. True size against one another.</p></div></div>
<div class=row>{block('turtle', 'The old turtle', 'large, one of her kind', 'A mossy rock in the river with a tree on it, until she stands up. A beak that shuts like a gate, and she spins. The chest under her tree is yours if you can get it.', 2330)}</div>'''
t = tempfile.mkdtemp(); open(f'{t}/p.html', 'w').write(html)
open(f'{t}/s.cjs', 'w').write(f"const {{chromium}}=require('playwright');(async()=>{{const b=await chromium.launch();const p=await b.newPage({{viewport:{{width:{W},height:1200}}}});await p.goto('file://{t}/p.html');await p.waitForTimeout(400);await p.screenshot({{path:'{t}/p.png',fullPage:true}});await b.close();}})();")
subprocess.run(['node', f'{t}/s.cjs'], check=True)
im = Image.open(f'{t}/p.png').convert('RGB'); im.save(out, quality=90, subsampling=0); print(out, im.size, round(os.path.getsize(out) / 1e6, 2), 'MB')
