"""THE SHEET: python3 tools/tomb_sheet.py <stills dir> <shots dir> <out.png>: the five close to, three dots for one; then the phone's own pictures."""
import json, sys
from PIL import Image, ImageDraw, ImageFont
st, sh, out = sys.argv[1:]
J = json.load(open(st + '/stills.json'))
F = ImageFont.load_default(20)
W, H, G = 1266, 584, 8
SHOTS = [('mummies', 'SHAMBLING MUMMIES: four at him, the rest at rest; front and back'), ('scarabs', 'SCARAB SWARMS: two waves over him, three running'),
         ('cobras', 'COBRAS: two strikes; reared; on their jars'), ('priests', 'JACKAL PRIESTS: the sign called down; raising; at rest'),
         ('brothers', 'THE GUARDIAN among his brothers: he is the third, waking'), ('risen', 'THE GUARDIAN risen, his throne broken behind him'),
         ('hand', 'his hand up'), ('down', 'his hand down'), ('behind', 'his hand up, from behind'), ('forty', 'FORTY IN A HALL')]
ROWS = [(3, ['mummy_bare_stand_f', 'mummy_gilded_stand_f', 'mummy_onearm_stand_f', 'mummy_dragger_stand_f', 'mummy_shroud_stand_b', 'mummy_bare_lunge_f', 'mummy_gilded_lunge_b']),
        (3, ['scarabs_run_f', 'scarabs_wave_bl', 'cobra_jar_f', 'cobra_rear_f', 'cobra_rear_bl', 'cobra_out_f']),
        (3, ['priest_stand_f', 'priest_stand_b', 'priest_call_f', 'priest_call_b', 'priest_raise_f'])]
strips = []
for z, names in ROWS:
    im = [Image.open(f'{st}/{n}.png').convert('RGBA') for n in names]
    im = [i.resize((i.width * z, i.height * z), 0) for i in im]
    s = Image.new('RGBA', (W * 2 + G, max(i.height for i in im) + 32), '#3a2c38')
    gap = (s.width - sum(i.width for i in im)) // (len(im) + 1)
    if gap < 0: raise SystemExit(f'{names[0]}: the row is too long by {-gap * (len(im) + 1)}')
    x = gap
    for i in im:
        s.alpha_composite(i, (x, s.height - 16 - i.height)); x += i.width + gap
    strips.append(s)
T = 30
hh = sum(s.height + G for s in strips)
S = Image.new('RGB', (W * 2 + G, (H + T + G) * 5 + hh), '#140c1e')
D = ImageDraw.Draw(S)
y = 0
for i, (n, t) in enumerate(SHOTS):
    x = (i % 2) * (W + G); yy = (i // 2) * (H + T + G)
    D.text((x + 8, yy + 3), t, fill='#f0d49a', font=F)
    S.paste(Image.open(f'{sh}/{n}.png').convert('RGB'), (x, yy + T))
y = 5 * (H + T + G)
for s in strips:
    S.paste(s.convert('RGB'), (0, y)); y += s.height + G
S.save(out, optimize=True)
print('SHEET', S.size)
