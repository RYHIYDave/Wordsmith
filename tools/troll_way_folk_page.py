#!/usr/bin/env python3
"""WHO LIVES IN THE TROLLS' JUNGLE, on one page 2400 wide, all of it out of the running game:
   python3 tools/troll_way_folk_page.py <dir of --what=page> <monkey throwing> <finback leaping> <hunter's net> <turtle spinning> <out.jpg>     each of the four: a picture @ the middle of its crop, shot.png@868,165
(godot/scripts/check_troll_way.gd `--what=page`, `--what=folk`, both at --phone=1200x560)"""
import base64, io, json, os, subprocess, sys, tempfile
from PIL import Image
D, *acts, out = sys.argv[1:]
W, CW, CH = 2400, 780, 648
def uri(im):
    b = io.BytesIO(); im.convert('RGB').save(b, 'PNG'); return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()
def cut(f, at, k):
    w, h = -(-CW // k), -(-CH // k); x, y = round(at[0] - w / 2), round(at[1] - h / 2); return Image.open(f).convert('RGB').crop((x, y, x + w, y + h)).resize((w * k, h * k), Image.NEAREST).crop((0, 0, CW, CH))
allof = Image.open(f'{D}/page_all.png').convert('RGB'); at = json.load(open(f'{D}/page.json')); mx, my = allof.width / 2, allof.height / 2 + 24
NAMES = {'hero': ('Hero', 14), 'jungle_turtle': ('Old turtle', 26), 'jungle_monkey': ('Thief monkey', -226), 'jungle_hunter': ('Troll hunter', 14), 'jungle_finback': ('Finback', 16), 'brute': ('Brute', 14), 'crawler': ('Centipede', 18)}
pins = ''.join(f'<div class="pin{" n" if k.startswith("jungle") else ""}" style="left:{(mx + at[k][0]) * 2}px;top:{(my + at[k][1] + d) * 2}px">{t}</div>' for k, (t, d) in NAMES.items())
WHO = [('jungle_monkey', 'The thief monkey', 'It sits up high and throws whatever it has stolen: fruit, skulls, hot coals. Hit it, and it tumbles down.', 5, (600, 268), 0),
       ('jungle_finback', 'The finback', 'It swims through the high grass, and all you see is the sail. Then it leaps.', 5, (612, 282), 1),
       ('jungle_hunter', 'The troll hunter', 'First comes the net, wide and slow. If it catches you, the spear is next.', 4, (598, 258), 2),
       ('jungle_turtle', 'The old turtle', 'A mossy stone in the river, until you come too near. Then she snaps, and she spins.', 3, (594, 252), 3)]
rows = ''
for k, name, line, z, mid, i in WHO:
    f, p = acts[i].rsplit('@', 1); L = [cut(f'{D}/page_{k}_{s}.png', mid, z) for s in (0, 1)] + [cut(f, [float(v) for v in p.split(',')], z)]
    rows += f'<section><h2>{name}</h2><p>{line}</p><div class=row>' + ''.join(f'<img src="{uri(q)}">' for q in L) + '</div></section>'
html = f'''<!doctype html><meta charset=utf8><style>*{{box-sizing:border-box;margin:0}} body{{width:{W}px;background:#10201f;color:#f0ead6;font-family:Inter,sans-serif;padding-bottom:15px}}
h1{{font-size:96px;font-weight:800;letter-spacing:-1px;padding:44px 30px 40px}} .place{{position:relative;width:{W}px}} .place img{{display:block;width:{W}px;image-rendering:pixelated}}
.pin{{position:absolute;transform:translateX(-50%);background:#0d1a1be0;border-radius:8px;padding:6px 18px;font-size:34px;font-weight:600;white-space:nowrap;color:#d8d2c0}} .pin.n{{background:#f2b84e;color:#1c1a18}}
section{{padding:44px 15px 0}} h2{{font-size:68px;padding:0 15px}} p{{font-size:46px;line-height:1.3;padding:8px 15px 24px}} .row{{display:flex;gap:15px}} .row img{{display:block;width:{CW}px;height:{CH}px;border-radius:10px}}</style>
<h1>Who lives in the trolls' jungle</h1><div class=place><img src="{uri(allof)}">{pins}</div>{rows}'''
t = tempfile.mkdtemp(); open(f'{t}/p.html', 'w').write(html)
open(f'{t}/s.cjs', 'w').write(f"const {{chromium}}=require('playwright');(async()=>{{const b=await chromium.launch();const p=await b.newPage({{viewport:{{width:{W},height:1200}}}});await p.goto('file://{t}/p.html');await p.waitForTimeout(400);await p.screenshot({{path:'{t}/p.png',fullPage:true}});await b.close();}})();")
subprocess.run(['node', f'{t}/s.cjs'], check=True)
im = Image.open(f'{t}/p.png').convert('RGB'); im.save(out, quality=88, subsampling=0); print(out, im.size, round(os.path.getsize(out) / 1e6, 2), 'MB')
