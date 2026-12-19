"""The launch audit's looks (19 Dec 2026): two halves cut from the running game (check_audit_looks.gd writes <name>_off.png and
<name>_on.png), put side by side, the game as it is on the left and the mend on the right, under a plain short title.
  python3 tools/audit_looks_pair.py <off.png> <on.png> <out.png> "<title>" [scale]
"""
import sys
from PIL import Image, ImageDraw, ImageFont


def font(size):
    for p in ("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"):
        try:
            return ImageFont.truetype(p, size)
        except OSError:
            pass
    return ImageFont.load_default()


def main():
    off, on, out, title = sys.argv[1:5]
    k = int(sys.argv[5]) if len(sys.argv) > 5 else 1
    a = Image.open(off).convert("RGB")
    b = Image.open(on).convert("RGB")
    if k != 1:
        a = a.resize((a.width * k, a.height * k), Image.NEAREST)
        b = b.resize((b.width * k, b.height * k), Image.NEAREST)
    gap, head, lab = 16, 54, 34
    w = a.width + b.width + gap * 3
    h = max(a.height, b.height) + head + lab + gap
    img = Image.new("RGB", (w, h), (18, 13, 24))
    d = ImageDraw.Draw(img)
    d.text((gap, 12), title, fill=(240, 232, 255), font=font(26))
    d.text((gap, head + 2), "AS IT IS", fill=(156, 150, 220), font=font(20))
    d.text((gap * 2 + a.width, head + 2), "MENDED (switch on)", fill=(122, 248, 240), font=font(20))
    img.paste(a, (gap, head + lab))
    img.paste(b, (gap * 2 + a.width, head + lab))
    img.save(out)


main()
