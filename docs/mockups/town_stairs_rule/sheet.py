# The pictures and the contact sheet of THE TOWN'S STAIRS BLOCKED, THE RULE, from the Godot game's own pictures
# (godot/scripts/check_stairs_rule.gd, `--only=stairsrule --cavein=1 --shots=<dir> --phone=1266x585 --touch=1`): the six
# pictures for his yes, in order, each the game's whole screen as a phone shows it, a few plain words under each.
#   python3 docs/mockups/town_stairs_rule/sheet.py <the shots' folder>
import shutil
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

shots = Path(sys.argv[1])
out = Path(__file__).parent
INK = (206, 240, 228)
DIM = (150, 170, 190)
BG = (12, 10, 20)
PAD = 16
W = 1266  # each picture on the sheet: the phone's screen at half its pixels
try:
    FONT = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 21)
    BOLD = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 26)
except OSError:
    FONT = BOLD = ImageFont.load_default()

PICS = [
    ("1_stairs_blocked_and_its_line", "1. The stairs blocked, and the line by them",
     "Back in town from floor 2. Walk up to the rubble: once each visit the game says the line on the left."),
    ("2_waypoint_named", "2. WAYPOINT over the waypoint",
     "The name is over the town's waypoint always, as GATE and WORDSMITH are over theirs."),
    ("3_lesson_take_the_waypoint", "3. The lesson: Take the WAYPOINT down",
     "In town in place of Take the STAIRS down, once the stairs are blocked and the stone is not yet his."),
    ("4_opened_at_floor1", "4. The game opened at the start of floor 1",
     "His stairs have caved in, floor 2 not reached. The rubble behind him; the welcome line on the left."),
    ("5_fall_screen", "5. A fall on floor 1 before floor 2",
     "You wake in dungeon 1, and the button Back to dungeon 1. It costs what a fall costs today."),
    ("6_welcome_in_town", "6. The game opened in town, floor 2 reached",
     "As today, in town; the stairs blocked; the welcome line names the waypoint."),
]
EXTRA = ["x1_start_screen_over_floor1"]

for name, _, _ in PICS:
    shutil.copyfile(shots / (name + ".png"), out / (name + ".png"))
for name in EXTRA:
    if (shots / (name + ".png")).exists():
        shutil.copyfile(shots / (name + ".png"), out / (name + ".png"))

first = Image.open(shots / (PICS[0][0] + ".png"))
H = round(first.height * W / first.width)
CAP = 78
HEAD = 64
cols = 2
rows = (len(PICS) + cols - 1) // cols
sheet = Image.new("RGB", (PAD + cols * (W + PAD), HEAD + rows * (H + CAP + PAD) + PAD), BG)
d = ImageDraw.Draw(sheet)
d.text((PAD, 18), "The town's stairs blocked: the rule. Off in the game until his yes. The game's own screens, as a phone shows them.", font=BOLD, fill=INK)
for i, (name, title, words) in enumerate(PICS):
    x = PAD + (i % cols) * (W + PAD)
    y = HEAD + (i // cols) * (H + CAP + PAD)
    im = Image.open(shots / (name + ".png")).convert("RGB").resize((W, H), Image.LANCZOS)
    sheet.paste(im, (x, y))
    d.text((x, y + H + 8), title, font=BOLD, fill=INK)
    d.text((x, y + H + 44), words, font=FONT, fill=DIM)
sheet.save(out / "contact_sheet.png")
print("contact_sheet.png", sheet.size)
