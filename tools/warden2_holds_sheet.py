# THE WARDEN DRAWN ANEW: each change from one hold of his hammer to another, its drawings side by side, one row a change (art/warden2_holds.ts).
#   python3 tools/warden2_holds_sheet.py <out.png> <a folder of tools/warden2_strip.ts pictures, a folder to a row: 00, 01 ..>
import glob, os, sys
from PIL import Image, ImageDraw, ImageFont
out, d = sys.argv[1], sys.argv[2]
NAMES = ["STANDING TO DRAGGED: he walks off, it tips over behind him and strikes the flags, only then it comes along",
         "DRAGGED TO LEANED ON: it slides on by itself, he hauls the haft up, hand to hand, his weight onto it last",
         "OUT OF THE DRAG INTO THE SWING, till it hangs over his back", "OUT OF THE DRAG INTO THE LOCKDOWN, round his right side and up",
         "FROM THE STRUCK HAMMER BACK: hauled home, stood by him, and off with it again",
         "THE IRON THROWN, the hammer left lying behind him", "THE CALL, the hammer left lying behind him",
         "HE DIES WALKING: it is drawn from behind him, he comes down on it", "HE DIES WITH IT OVER HIM: it falls round his right side", "HE DIES HOLDING IT UP: it falls straight down beside him", "HE DIES WITH IT IN THE FLOOR: dragged home as he goes down"]
rows = [[Image.open(f).convert('RGBA') for f in sorted(glob.glob(os.path.join(d, k, '*.png')))] for k in sorted(os.listdir(d))]
box = lambda r: (min(i.getbbox()[0] for i in r), min(i.getbbox()[1] for i in r), max(i.getbbox()[2] for i in r), max(i.getbbox()[3] for i in r))
B = [box(r) for r in rows]
TOP = 34
wide = lambda i: i.getbbox()[2] - i.getbbox()[0] + 14
W = max(sum(map(wide, r)) for r in rows)
H = sum(b[3] - b[1] + TOP + 10 for b in B)
sheet = Image.new('RGBA', (W, H), (40, 38, 56, 255))
D = ImageDraw.Draw(sheet)
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 19)
y = 0
for name, b, r in zip(NAMES, B, rows):
    D.rectangle((0, y, W, y + 28), fill=(28, 26, 40, 255))
    D.text((10, y + 3), name, fill=(240, 226, 190), font=font)
    x = 4
    for m in r:
        q = m.getbbox()
        sheet.alpha_composite(m.crop((q[0], b[1], q[2], b[3])), (x, y + TOP))
        x += wide(m)
    y += b[3] - b[1] + TOP + 10
assert max(sheet.size) <= 4096, sheet.size
sheet.convert('RGB').save(out, optimize=True)
print(out, sheet.size)
