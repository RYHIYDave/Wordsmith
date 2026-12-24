"""THE UNFINISHED'S PAGES (docs/audit/2026-12-24/unfinished): the hall's plates and the hero's pictures as plain dots, then the pages.
  godot ... --only=places --floor=6 --placesanew=6 --part=plates --shots=<plates>   the hall with nobody in it
  python3 tools/unfinished_drawn.py prep <dir> <plates> <the new Warrior's sheets>
  node --import tsx tools/unfinished_drawn.ts <dir> [--shapes]
  python3 tools/unfinished_drawn.py pages <dir> <out>"""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

def prep(D, PL, HR):
    os.makedirs(f'{D}/prep', exist_ok=True)
    M = np.array(Image.open(f'{PL}/mos_out.png').convert('RGB')).astype(np.int16); H, W, _ = M.shape
    # the terrace: what the sun and his marks may lie on
    m = Image.new('L', (W, H), 0); d = ImageDraw.Draw(m)
    d.polygon([(425, 470), (600, 355), (640, 300), (700, 300), (820, 200), (930, 190), (1010, 255), (1130, 292), (1230, 318), (1330, 372), (1420, 440), (1370, 520), (1260, 640), (1110, 676), (1104, 616), (1035, 588), (1000, 560), (925, 600), (920, 690), (800, 700), (700, 690), (560, 640), (430, 560)], fill=255)
    for b in [[(575, 520), (575, 470), (620, 445), (655, 470), (655, 520)], [(560, 575), (580, 530), (650, 530), (665, 590), (700, 600), (680, 650), (580, 640)], [(905, 285), (905, 240), (945, 222), (975, 245), (975, 290), (940, 300)]]: d.polygon(b, fill=0)
    F = np.array(m); L = M @ np.array([.3, .5, .2])
    # his own shape in sunlight on the floor, laid back into the shade
    dark = M.copy(); pool = (L > 140) & (F > 0)
    # (the hoist's rail and the stone before it stand over the pool: they stay)
    R = np.array([[44, 58, 94], [50, 66, 101], [58, 76, 109], [66, 84, 117]]); k = np.digitize(L, [182, 200, 222]); dark[pool] = R[k[pool]]
    M.astype(np.uint8).tofile(f'{D}/prep/sun.rgb'); dark.astype(np.uint8).tofile(f'{D}/prep/dark.rgb'); F.tofile(f'{D}/prep/floor.a')
    shut = M.copy(); q = np.array(Image.open(f'{PL}/plate_in_0_0.png').convert('RGB')); shut[91:91 + 584, 640:640 + 1266] = q
    shut.astype(np.uint8).tofile(f'{D}/prep/shut.rgb')
    J = json.load(open(f'{HR}/warrior-anew.json')); HS = [Image.open(f'{HR}/{n}').convert('RGBA') for n in J['sheets']]; o = {'w': W, 'h': H, 'hero': {}}
    for n, i in {'guard': 2450, 'guardL': 2394, 'back': 2100, 'backoff': 2268, 'look': 2156, 'strike': 462, 'strikeR': 1050, 'tumble': 1092, 'dodge': 1078, 'dodge2': 1134, 'runback': 1106, 'runR': 2436, 'runL': 2408, 'hide': 1764, 'hide2': 1484, 'leap': 910}.items():
        f = J['frames'][i]; p = J['parts'][f[5]]; im = HS[f[0]].crop((f[1], f[2], f[1] + f[3], f[2] + f[4])); open(f'{D}/prep/hero_{n}.rgba', 'wb').write(im.tobytes()); o['hero'][n] = {'w': im.width, 'h': im.height, 'ax': round(p['ax'] * 2), 'ay': round(p['ay'] * 2)}
    json.dump(o, open(f'{D}/prep/prep.json', 'w'))

if __name__ == '__main__':
    if sys.argv[1] == 'prep': prep(*sys.argv[2:5])
