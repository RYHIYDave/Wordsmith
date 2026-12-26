#!/usr/bin/env python3
"""THE BROKEN TUSK, its plan as one page:  python3 tools/troll_way_page.py <map.png (tools/troll_way_look.ts: all, every second dot)> <dir of the stills> <out.jpg>
   The map is the place's own engine's, in the true measure; the stills are the running game's (check_troll_way.gd). Laid out as a page and pictured by the browser that is here."""
import base64, io, subprocess, sys, tempfile, os
from PIL import Image
mp, shots, out = sys.argv[1:4]
X0, Y0, ST = -3900, -640, 2            # (troll_way_look.ts ALL, and the step it was drawn with)
CROP = (-3790, -470, 790, 2330)        # what of it the page shows, dots from the hall's middle
W = 2688
k = W / (CROP[2] - CROP[0])
H = round((CROP[3] - CROP[1]) * k)
def uri(im, q=92):
    b = io.BytesIO(); im.convert('RGB').save(b, 'JPEG', quality=q, subsampling=0); return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()
m = Image.open(mp).convert('RGB').crop(tuple((v - (X0 if i % 2 == 0 else Y0)) // ST for i, v in enumerate(CROP))).resize((W, H), Image.LANCZOS)
at = lambda x, y: (((x - y) * 32 - CROP[0]) * k, ((x + y - 92) * 16 - CROP[1]) * k)
P = []
def pin(n, name, x, y, dx=0, dy=0):
    a, b = at(x, y); P.append(f'<div class=pin style="left:{a + dx:.0f}px;top:{b + dy:.0f}px"><b>{n}</b><span>{name}</span></div>')
def note(text, x, y, dx, dy):
    a, b = at(x, y); c, d = a + dx, b + dy
    P.append(f'<svg style="left:0;top:0" width={W} height={H}><line x1={a:.0f} y1={b:.0f} x2={c:.0f} y2={d:.0f} stroke="#f4eed8" stroke-width=3 /><circle cx={a:.0f} cy={b:.0f} r=6 fill="#f4eed8" /></svg><div class=note style="left:{c:.0f}px;top:{d:.0f}px">{text}</div>')
pin(1, 'The Ford', 42, 147, -150, 10); pin(2, 'The High Grass', 80, 148, -120, -8); pin(3, "The Hunters' Camp", 90, 108, 60, 78); pin(4, 'The Stair', 40, 99, -330, 40); pin(5, 'His hall', 52, 50, -40, 20)
note('he comes in here:<br>the portal', 38.6, 134.4, -210, -250)
note('one of these stones has eyes', 51, 131.2, -70, -400)
note('a chest between its teeth', 55.2, 127.6, 130, -250)
note('his footprints lead all the way:<br>old and mossy here&nbsp;…', 60.6, 134.9, -110, 190)
note('… water still running<br>into them here', 80.6, 108.6, 650, 56)
note('only fins are seen', 90.5, 138, 430, -20)
note('a tree he bit through', 88.6, 120.4, 210, 96)
note('a log on ropes: whoever stands<br>under it, monsters too', 73.8, 97.9, 560, -190)
note('a chest in the cage', 87.4, 101.2, 330, -60)
note('his tusk, stuck in a stone:<br>it gave the place its name', 65.6, 98.8, 520, -250)
note('monkeys throw things<br>out of the mouths and ears', 42.6, 85.2, -430, -110)
note('a chest behind the teeth', 41.9, 96.6, -420, -80)
S4 = [('1_ford', 'The Ford', 'A green river, clear to the bottom. Stepping stones, two great heads that fell in long ago.', 'Look before you step. One stone is a turtle, and she stands up.', 'Finbacks at the bank, a centipede under the reeds, <b>the old turtle</b> if you wake her.'),
      ('2_grass', 'The High Grass', 'Grass to the chest, wind going over it. Something is in it: only fins are seen, cutting through like sharks.', 'Get onto a flat stone or his trodden path. On bare ground a finback is clumsy.', '<b>Finbacks</b>, more and more of them, from every side.'),
      ('3_camp', "The Hunters' Camp", 'What trolls hunt with: a spiked log on ropes, a net under leaves, cages. All of it can be seen by whoever looks.', 'Lure them under the log and cut the rope. It hits monsters just as hard.', '<b>Troll hunters</b> with net and hook, a brute, centipedes.'),
      ('4_stair', 'The Stair', "Three wide landings, steps made for a troll's legs, old stone heads on either side.", 'The great crowd. Bring the monkeys down off their heads, or keep moving.', '<b>Monkeys</b> above, a crowd below, hunters, brutes. Then nobody: only his fire.')]
cards = ''.join(f'<div class=card><img src="{uri(Image.open(f"{shots}/{f}.png"))}"><h2><b>{i + 1}</b>{n}</h2><p>{a}</p><p class=h>What it asks of you</p><p>{b}</p><p class=h>Who is there</p><p>{c}</p></div>' for i, (f, n, a, b, c) in enumerate(S4))
rows = ''.join(f'<tr><td><b>{a}</b></td><td>{b}</td><td>{c}</td></tr>' for a, b, c in [('Monkey', 'small, new', 'a thief; sits high, throws skulls, fruit, hot coals, and laughs'), ('Finback', 'small, new', 'circles in the grass, turns in, leaps'), ('Centipede', 'small, from the game', 'comes in numbers'), ('Troll hunter', 'medium, new', 'a wide slow net, a hooked spear'), ('Troll brute', 'medium, from the game', 'the club'), ('Old turtle', 'large, new', 'one of her kind; snaps, spins; a chest on her back')])
html = f'''<!doctype html><meta charset=utf8><style>
*{{box-sizing:border-box;margin:0}} body{{width:{W}px;background:#10201f;color:#f0ead6;font-family:Inter,sans-serif}}
.map{{position:relative;width:{W}px;height:{H}px;background:url({uri(m, 94)})}} .map svg,.pin,.note{{position:absolute}}
.fade{{position:absolute;left:0;bottom:0;width:100%;height:120px;background:linear-gradient(transparent,#10201f)}}
h1{{position:absolute;left:64px;top:44px;font-size:118px;font-weight:800;letter-spacing:-2px;text-shadow:0 4px 18px #061012,0 0 50px #061012}}
.sub{{position:absolute;left:70px;top:196px;width:980px;font-size:38px;line-height:1.36;text-shadow:0 2px 10px #061012,0 0 26px #061012}}
.pin{{display:flex;align-items:center;gap:16px;white-space:nowrap;text-shadow:0 3px 12px #061012,0 0 24px #061012}} .pin b,h2 b{{display:inline-flex;width:62px;height:62px;border-radius:50%;background:#f2b84e;color:#1c1a18;font-size:36px;align-items:center;justify-content:center;text-shadow:none;flex:none}} .pin span{{font-size:50px;font-weight:750}}
.note{{transform:translate(-50%,-50%);background:#0d1a1be8;border-radius:10px;padding:10px 20px;font-size:29px;font-weight:600;line-height:1.28;text-align:center;white-space:nowrap}}
.cards{{display:grid;grid-template-columns:repeat(4,1fr);gap:26px;padding:10px 32px 30px}} .card{{background:#1b302e;border-radius:14px;overflow:hidden;padding-bottom:26px}} .card img{{width:100%;display:block;margin-bottom:22px}}
.card h2{{display:flex;align-items:center;gap:16px;font-size:42px;padding:0 24px 12px}} h2 b{{width:52px;height:52px;font-size:30px}} .card p{{font-size:30px;line-height:1.4;padding:0 24px}} .card p.h{{color:#f2b84e;font-weight:700;padding-top:16px}}
.low{{display:grid;grid-template-columns:1.32fr 1fr;gap:26px;padding:0 32px 40px}} .box{{background:#1b302e;border-radius:14px;padding:26px 30px;font-size:30px;line-height:1.42}} .box h3{{color:#f2b84e;font-size:34px;margin-bottom:12px}} table{{border-collapse:collapse;width:100%}} td{{padding:9px 18px 9px 0;border-top:2px solid #2c4642;vertical-align:top}} tr:first-child td{{border:0}}
</style><div class=map><div class=fade></div>{''.join(P)}<h1>The Broken Tusk</h1><div class=sub>The way through the jungle to the Troll Chieftain, five to eight minutes. Nothing points the way: he has walked here, and his footprints get fresher with every place.</div></div>
<div class=cards>{cards}</div><div class=low><div class=box><h3>Who lives here: six kinds</h3><table>{rows}</table></div><div class=box><h3>How his tracks tell the way</h3>First footprints with moss in them, a frog sitting in one. A thigh bone, gnawed. In the meadow the grass still lies where he went. A tree bitten through. Water still running into the prints. His tusk, broken off in a stone. On the last steps they are steaming.<h3 style="margin-top:22px">To be found: five chests</h3>Between the teeth of a fallen head, on the turtle's back, in the hand in the meadow, in the cage, behind a stone mouth on the stair.</div></div>'''
t = tempfile.mkdtemp(); open(f'{t}/p.html', 'w').write(html)
open(f'{t}/s.cjs', 'w').write(f"const {{chromium}}=require('playwright');(async()=>{{const b=await chromium.launch();const p=await b.newPage({{viewport:{{width:{W},height:1200}}}});await p.goto('file://{t}/p.html');await p.waitForTimeout(400);await p.screenshot({{path:'{t}/p.png',fullPage:true}});await b.close();}})();")
subprocess.run(['node', f'{t}/s.cjs'], check=True)
im = Image.open(f'{t}/p.png').convert('RGB'); im.save(out, quality=88, subsampling=0); print(out, im.size, round(os.path.getsize(out) / 1e6, 2), 'MB')
