#!/usr/bin/env python3
"""Audit (art-heroes, second pass): check_auditmoments.gd's films as frame strips. python3 moment_strips.py <p2 dir> <out dir>"""
import sys, json, glob, os
from PIL import Image, ImageDraw
P, O = sys.argv[1], sys.argv[2]
def strip(rows, path, w, h, every=1, maxn=12, up=0.75):
    sheet = Image.new('RGB', (160 + maxn * w, len(rows) * (h + 4)), (16, 16, 32)); dr = ImageDraw.Draw(sheet)
    for r, (label, d, name, at) in enumerate(rows):
        fs = sorted(glob.glob(f'{d}/m_{name}_[0-9][0-9].png'))[::every][:maxn]
        dr.text((4, r * (h + 4) + h // 2 - 6), label, fill='white')
        x, y = at
        for i, f in enumerate(fs):
            im = Image.open(f).convert('RGB').crop((int(x - w / 2), int(y - h * up), int(x + w / 2), int(y + h * (1 - up))))
            sheet.paste(im, (160 + i * w, r * (h + 4)))
    sheet = sheet.resize((sheet.width * 2, sheet.height * 2), Image.NEAREST); sheet.save(path, quality=85); print(path, sheet.size)
rows = []
for c in ['warrior', 'ranger', 'mage', 'warlock', 'tinkerer', 'brawler']:
    d = glob.glob(f'{P}/auditmoments_--cls_{c}*')[0]; m = json.load(open(f'{d}/moments.json'))
    for side in ['front', 'side']:
        if f'hit_{side}' in m: rows.append((f'{c} hit, {side}', d, f'hit_{side}', m[f'hit_{side}']['at']))
strip(rows, f'{O}/moment_hero_hit.jpg', 90, 100, 1, 15)
d = glob.glob(f'{P}/auditmoments_--cls_warrior')[0]; m = json.load(open(f'{d}/moments.json'))
strip([('death: ' + m.get('death_kind', ''), d, 'death', m['death']['at'])], f'{O}/moment_death.jpg', 120, 110, 2, 15)
strip([('boss: ' + m.get('boss_kind', ''), d, 'boss', m['boss']['at'])], f'{O}/moment_boss_death.jpg', 220, 200, 3, 15)
strip([('loot: plain, magic, rare, unique', d, 'loot', m['loot']['at'])], f'{O}/moment_loot.jpg', 260, 120, 4, 6)
strip([('level up', d, 'level', m['level']['at']), ('flask', d, 'flask', m['flask']['at'])], f'{O}/moment_level_flask.jpg', 200, 160, 3, 12)
strip([('chest', d, 'chest', m['chest']['at']), ('quest mark', d, 'quest', m['quest']['at'])], f'{O}/moment_chest_quest.jpg', 200, 160, 2, 12)
