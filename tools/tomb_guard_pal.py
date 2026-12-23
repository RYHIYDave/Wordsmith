#!/usr/bin/env python3
# THE TOWN'S CURSED GUARDS, DEAD LONGER (the pyramid's guards): the same pictures (assets/townfolk/town_guard-*.png, one byte a dot), another
# list of colours: their brass gone green, linen where the red cloth was, the fire in them low. -> assets/tombfolk/old_guard-pal.png
#   python3 tools/tomb_guard_pal.py        (again whenever tools/godot_bake_town.ts has baked the guard)
from PIL import Image
TO = {
    # (brass)
    'e2ac40': '7fae8c', 'ac7424': '4a7f74', '663a18': '2b4a52', '2a120e': '141a2a', 'ffec9c': 'd4e8c0', '9c6838': '8a7c70', 'cc9c5c': 'd9c8a4', '6a3e24': '5a4c50', '3c2018': '332a3c',
    # (cloth)
    'c03a32': 'cdbb9c', 'e8705a': 'efe2c4', '861c24': '8d7a70', '4c0e18': '4e4250', '24060e': '241c30', 'c02a3a': 'a8948a',
    # (fire)
    'e2374a': '6e2a2a', '8a1444': '4a2040', 'ffb83c': 'c8782c', 'ffe884': 'eab04a', 'ff7a2c': '8e4420', 'fffbe0': 'f6d48a',
}
p = Image.open('godot/assets/townfolk/town_guard-pal.png').convert('RGBA')
n = 0
for x in range(p.width):
    c = p.getpixel((x, 0))
    k = '%02x%02x%02x' % c[:3]
    if c[3] and k in TO:
        p.putpixel((x, 0), tuple(int(TO[k][i:i + 2], 16) for i in (0, 2, 4)) + (c[3],))
        n += 1
p.save('godot/assets/tombfolk/old_guard-pal.png')
print(n, 'of', len(TO), 'colours changed')
