# The contact sheet and the stills of THE TOWN'S STAIRS BLOCKED, from the Godot game's own pictures
# (godot/scripts/check_town_stairs.gd, `--only=townstairs --place=town --cavein=1 --shots=<dir> --phone=1266x585 --touch=1`):
# the stairs as they are today and blocked, side by side, by night and by day, a hero beside them; the whole screen as a
# phone shows it and the stairs cut out close; he stood all round the blocked stairs; seen from up the hall; and floor 1's
# heap, the same fall from below, to set beside it.
#   python3 docs/mockups/town_stairs_blocked/sheet.py <the shots' folder>
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

shots = Path(sys.argv[1])
out = Path(__file__).parent
# (the stairs, in the picture's own pixels: the check's pictures are 2532 x 1168, he at their middle, the stairs to his right)
CLOSE = (1150, 430, 1850, 880)
# (he stood round them: he is at the middle)
ROUND = (966, 361, 1566, 781)
# (seen from up the hall: the stairs under him and to the left)
FAR = (816, 520, 1616, 1040)
# (floor 1's heap: the arch up the screen from him and to the left)
HEAP = (960, 250, 1560, 670)
INK = (206, 240, 228)
DIM = (150, 170, 190)
BG = (12, 10, 20)
PAD = 14
try:
    FONT = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 19)
    BOLD = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 24)
except OSError:
    FONT = BOLD = ImageFont.load_default()


def shot(name):
    return Image.open(shots / (name + ".png")).convert("RGB")


def cut(name, box, w):
    im = shot(name).crop(box)
    return im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)


# THE STILLS: the whole screen (a phone's 2532 x 1170 halved) and the stairs cut out close, at the pictures' own size
STILLS = {"night_open": "night_today", "night_blocked": "night_blocked", "day_open": "day_today", "day_blocked": "day_blocked"}
for name, to in STILLS.items():
    im = shot(name)
    im.resize((im.width // 2, im.height // 2), Image.NEAREST).save(out / (to + ".png"))
    im.crop(CLOSE).save(out / (to + "_close.png"))
for tag in ("night", "day"):
    a = shot(tag + "_open").crop(CLOSE)
    b = shot(tag + "_blocked").crop(CLOSE)
    pair = Image.new("RGB", (a.width * 2 + 8, a.height), BG)
    pair.paste(a, (0, 0))
    pair.paste(b, (a.width + 8, 0))
    pair.save(out / (tag + "_side_by_side.png"))

# THE CONTACT SHEET
W = 1900
half = (W - 3 * PAD) // 2
rows = []  # each: (heading or None, [(picture, label)])
for tag, head in (("night", "BY NIGHT (the town until he first rides the cage up from floor 5)"), ("day", "BY DAY (after it)")):
    rows.append((head, [(cut(tag + "_open", CLOSE, half), "today: the stairs down, open"), (cut(tag + "_blocked", CLOSE, half), "BLOCKED: the stairwell filled with the fallen stone")]))
rows.append(("THE WHOLE SCREEN, as a phone shows it", [(cut("night_open", (0, 0, 2532, 1168), half), "night, today"), (cut("night_blocked", (0, 0, 2532, 1168), half), "night, blocked")]))
rows.append((None, [(cut("day_open", (0, 0, 2532, 1168), half), "day, today"), (cut("day_blocked", (0, 0, 2532, 1168), half), "day, blocked")]))
fifth = (W - 6 * PAD) // 5
rows.append(("HE STOOD ALL ROUND IT: drawn before it and behind it rightly (what rises over the kerb stands in the depth's order)", [
    (cut("day_round_behind_a", ROUND, fifth), "behind its far kerb"),
    (cut("day_round_behind_b", ROUND, fifth), "behind, by the cage"),
    (cut("day_round_top_end", ROUND, fifth), "at its top end"),
    (cut("day_round_before", ROUND, fifth), "before its near kerb"),
    (cut("day_round_lower_end", ROUND, fifth), "past its lower end"),
]))
third = (W - 4 * PAD) // 3
rows.append(("SEEN FROM UP THE HALL at night, his own light far from it; and FLOOR 1'S HEAP, the same fall seen from below", [
    (cut("night_far_open", FAR, third), "night, from up the hall: today"),
    (cut("night_far_blocked", FAR, third), "night, from up the hall: blocked"),
    (cut("day_floor1_heap", HEAP, third), "floor 1: the stairs up, caved in behind him (in the game today)"),
]))
H = PAD
for head, pics in rows:
    H += (34 if head else 0) + max(p.height for p, _ in pics) + 30 + PAD
sheet = Image.new("RGB", (W, H), BG)
d = ImageDraw.Draw(sheet)
y = PAD
for head, pics in rows:
    if head:
        d.text((PAD, y), head, fill=INK, font=BOLD)
        y += 34
    x = PAD
    for p, label in pics:
        sheet.paste(p, (x, y))
        d.text((x + 2, y + p.height + 5), label, fill=DIM, font=FONT)
        x += p.width + PAD
    y += max(p.height for p, _ in pics) + 30 + PAD
sheet.save(out / "contact_sheet.png")
print("contact_sheet.png", sheet.size, "and", len(STILLS) * 2 + 2, "stills")
