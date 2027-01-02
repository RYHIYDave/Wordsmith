"""(tools/first/skins_sheet.sh) Lays the pictures of one hero after another on one sheet: two weapons a row, the piece from the bag first."""
import sys, glob
from PIL import Image, ImageDraw, ImageFont
T, out, R = sys.argv[1:4]
ICON = {n: i for i, n in enumerate(["Patience", "Empty Cloak", "Slow Knife", "Nine Sheaths", "Shears", 0, 0, 0, "Single Chamber", "On the Beat", "Fistful", "Carousel", "Bank Shot", 0, 0, 0, "Reckoning", "Comet Chain", "Many Heads", "Forced March"]) if n}
bag = Image.open(R + "/godot/assets/loot/new_uniques.png").convert("RGBA")
F = ImageFont.truetype(sorted(glob.glob(R + "/godot/assets/font/*.ttf") + glob.glob(R + "/godot/assets/font/*.otf") + glob.glob("/usr/share/fonts/**/*.ttf", recursive=True))[0], 30)
K = 3; rows = []
for h, names in (("a", ["Patience", "Empty Cloak", "Slow Knife", "Nine Sheaths", "Shears"]), ("s", ["Single Chamber", "On the Beat", "Fistful", "Carousel", "Bank Shot"]), ("c", ["Reckoning", "Comet Chain", "Many Heads", "Forced March"])):
    g = [Image.open(f"{T}/{h}{k}.png").convert("RGB") for k in (0, 1)]; n = len(names); cells = []
    for i, name in enumerate(names):
        j = ICON[name]; pic = bag.crop((j * 56, 40, j * 56 + 56, 96)).resize((56 * K, 56 * K), 0)
        st, bl = [q.crop((0, i * q.height // n, q.width, (i + 1) * q.height // n)) for q in g]
        e = Image.new("RGB", (56 * K + 40 + st.width + bl.width, st.height if st.height >= bl.height else bl.height), g[0].getpixel((0, 0)))
        D = ImageDraw.Draw(e); D.rectangle((0, 0, 56 * K + 39, e.height), fill="#231d2e"); e.paste(pic, (20, (e.height - 56 * K) // 2 - 26), pic)
        D.text((20 + 28 * K - D.textlength(name, F) / 2, (e.height + 56 * K) // 2 - 12), name, font=F, fill="#f2e6cc") if D.textlength(name, F) < 205 else [D.text((20 + 28 * K - D.textlength(w, F) / 2, (e.height + 56 * K) // 2 - 12 + 34 * m), w, font=F, fill="#f2e6cc") for m, w in enumerate(name.split())]
        e.paste(st, (56 * K + 40, e.height - st.height)); e.paste(bl, (56 * K + 40 + st.width, e.height - bl.height)); cells.append(e)
    rows += [cells[i:i + 2] for i in range(0, n, 2)]
G = 14; W = max(sum(c.width + G for c in r) for r in rows) + G; H = sum(max(c.height for c in r) + G for r in rows) + G
S = Image.new("RGB", (W, H), "#15121f"); y = G
for r in rows:
    x = G
    for c in r: S.paste(c, (x, y)); x += c.width + G
    y += max(c.height for c in r) + G
S.save(out, optimize=True); print(S.size)
