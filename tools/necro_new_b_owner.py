# The Necromancer designed new, the page for the owner out of the running game: she and her dead five times enlarged, and all of them once more as the phone shows them.
#   python3 tools/necro_new_b_owner.py <page.png> <crowd.png> <crowd2.png> <out.jpg>        (the pictures: tools/necro_new_b_film.sh --part=page, --part=crowd)
import sys
from PIL import Image
page, crowd, crowd2, out = sys.argv[1:5]
i = Image.open(page).convert('RGB'); w, h = i.size
top = i.crop((w // 2 - 217, h // 2 - 158, w // 2 + 263, h // 2 + 112)).resize((2400, 1350), Image.NEAREST)
o = Image.new('RGB', (2400, 1350 + 10 + 584), (0x14, 0x12, 0x1e)); o.paste(top, (0, 0))
for n, f in enumerate((crowd, crowd2)):
    c = Image.open(f).convert('RGB'); o.paste(c.crop((38, 0, 38 + 1195, 584)), (n * 1205, 1360))
o.save(out, quality=93, subsampling=0); print(out, o.size)
