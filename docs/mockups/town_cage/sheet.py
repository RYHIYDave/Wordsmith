# The contact sheet and the stills of THE TOWN'S CAGE COMING UP THROUGH ITS TRAP DOOR, from the Godot game's own pictures
# (godot/scripts/check_town_cage.gd, `--only=towncage --shots=<dir>`): each picture cut to the hall's corner, the film's
# moments laid in order on one sheet, its frame and what happens in it under each.
#   python3 docs/mockups/town_cage/sheet.py <the shots' folder>
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

shots = Path(sys.argv[1])
out = Path(__file__).parent
# (the corner, in the picture's own pixels: the check's pictures are 2532 x 1168, the cage at their middle)
BOX = (966, 250, 1566, 760)
# (the pictures of the corner before and after have him two tiles to the hatch's left, so the corner lies off their middle)
ASIDE = {"1_before.png": (128, 64), "4_after.png": (128, 64)}


def box(name):
    dx, dy = ASIDE.get(name, (0, 0))
    return (BOX[0] + dx, BOX[1] + dy, BOX[2] + dx, BOX[3] + dy)

FILM = [
    ("1_before.png", "BEFORE (night): only the hatch, shut"),
    ("2_film_000_hatch_shut.png", "0: he arrives: the hatch, shut"),
    ("2_film_015_knock.png", "15: a knock from below, the leaves jump"),
    ("2_film_023_bolt_back.png", "23: the bolt shoots back"),
    ("2_film_030_leaves_sliding.png", "30: the leaves whip apart"),
    ("2_film_034_leaves_strike.png", "34: they strike their stops"),
    ("2_film_037_shaft_open.png", "37: the shaft open"),
    ("2_film_044_cage_comes.png", "44: the cage comes up, him in it"),
    ("2_film_050_cage_rising.png", "50: rising"),
    ("2_film_058_cage_rising.png", "58: slowing"),
        ("2_film_069_lands.png", "69: it lands on them"),
    ("2_film_071_lands_dust.png", "71: dust, sparks, grit"),
    ("2_film_076_settling.png", "76: settling"),
    ("2_film_088_gate_opening.png", "88: the gate rattles back"),
    ("2_film_097_gate_open.png", "97: open"),
    ("3_steps_out.png", "he steps out"),
    ("4_after_stepped_out.png", "out, and looks up the hall"),
    ("4_after.png", "AFTER: the cage stands in town"),
]
COLS = 6
PAD = 10
LABEL = 34
w = BOX[2] - BOX[0]
h = BOX[3] - BOX[1]
k = 0.62
cw = int(w * k)
ch = int(h * k)
rows = (len(FILM) + COLS - 1) // COLS
sheet = Image.new("RGB", (PAD + COLS * (cw + PAD), PAD + rows * (ch + LABEL + PAD)), (12, 10, 20))
draw = ImageDraw.Draw(sheet)
try:
    font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 15)
except OSError:
    font = ImageFont.load_default()
for i, (name, what) in enumerate(FILM):
    im = Image.open(shots / name).convert("RGB").crop(box(name)).resize((cw, ch), Image.LANCZOS)
    x = PAD + (i % COLS) * (cw + PAD)
    y = PAD + (i // COLS) * (ch + LABEL + PAD)
    sheet.paste(im, (x, y))
    draw.text((x + 2, y + ch + 8), what, fill=(206, 240, 228), font=font)
sheet.save(out / "contact_sheet.png")

# the stills, whole (as a phone shows the game) and close
STILLS = {
    "1_before.png": "still_1_before",
    "2_film_030_leaves_sliding.png": "still_2_door_opening",
    "2_film_050_cage_rising.png": "still_3_cage_rising",
    "3_steps_out.png": "still_4_steps_out",
    "4_after.png": "still_5_after",
}
for name, to in STILLS.items():
    im = Image.open(shots / name).convert("RGB")
    im.resize((im.width // 2, im.height // 2), Image.NEAREST).save(out / (to + ".png"))
    im.crop(box(name)).save(out / (to + "_close.png"))
print("contact_sheet.png", sheet.size, "and", len(STILLS) * 2, "stills")
