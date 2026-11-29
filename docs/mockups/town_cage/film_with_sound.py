# THE FILM WITH ITS SOUND, for his yes: the town's cage's first ride and a second, from the game as it plays with the switch on
# (godot/scripts/check_cage_ride.gd `film`, `--only=cageride_film`: the wiring's own, town_cage_ride.gd, not a stand-in).
#   python3 docs/mockups/town_cage/film_with_sound.py [a folder to work in]
# from the repository's root, Godot 4.7.2 as `godot`, with xvfb-run, ffmpeg and Python's PIL (`godot --headless --path godot
# --import` once in a fresh checkout). It makes, beside this file:
#   town_cage_ride_sound.mp4        H.264 and AAC, 1266 x 584 (a phone's 2532 x 1170 halved, the touch controls on), 30 a second
#   town_cage_ride_sound_sheet.png  its key frames in order, each with what is in it (the film's own jolts among them)
# HOW: one run of the game under `--fixed-fps 30`. Godot's movie writer records the run's sound (and its picture, but only at
# 960 x 540, whatever the window: not used but to find the step). The check keeps every frame of the two rides as the phone
# shows it (f_00000.png and on) and says which of the frames the game drew those were (KEEP). The sound of just those frames is
# cut out of the recording and laid under them: the step between the check's count of frames and the recording's is found by
# setting the brightness of the kept frames, one by one, against the recording's (the curtain's fall and rise in them), so that
# the two are in step to the frame. Nothing here knows the film's length or its jolts: Art's sheets drawn again, it is run again.
import re
import subprocess
import sys
import tempfile
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

here = Path(__file__).resolve().parent
root = here.parent.parent.parent
work = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else Path(tempfile.mkdtemp(prefix="cage_film_"))
frames = work / "frames"
frames.mkdir(parents=True, exist_ok=True)
for old in frames.glob("f_*.png"):
    old.unlink()
FPS = 30
movie = work / "sound.avi"

# 1. the game, once
log = subprocess.run(
    ["xvfb-run", "-a", "godot", "--path", str(root / "godot"), "--rendering-driver", "opengl3", "--fixed-fps", str(FPS),
     "--write-movie", str(movie), "--", "--only=cageride_film", "--shots=" + str(frames), "--phone=1266x585", "--touch=1"],
    capture_output=True, text=True).stdout
(work / "log.txt").write_text(log)
keeps = [(int(a), int(b)) for a, b in re.findall(r"CAGERIDE FILM KEEP (\d+) (\d+)", log)]
keys = [(int(i), what.strip()) for i, what in re.findall(r"CAGERIDE FILM KEY (\d+) (.*)", log)]
m = re.search(r"CAGERIDE FILM FRAMES (\d+) drawn, (\d+) kept", log)
if not keeps or m is None:
    sys.exit("the game did not film it: see " + str(work / "log.txt"))
drawn, kept = int(m.group(1)), int(m.group(2))
pngs = sorted(frames.glob("f_*.png"))
assert len(pngs) == kept == sum(b - a + 1 for a, b in keeps), (len(pngs), kept, keeps)

# 2. the step between the check's count of the frames drawn and the recording's: by brightness, frame by frame
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(movie), "-vf", "scale=32:18,format=gray", "-f", "rawvideo", "-"],
                     capture_output=True).stdout
rec = [sum(raw[i:i + 576]) / 576.0 for i in range(0, len(raw) - 575, 576)]
mine = []
for p in pngs:
    g = Image.open(p).convert("L").resize((32, 18), Image.BILINEAR)
    mine.append(sum(g.tobytes()) / 576.0)
# (each kept frame's place in the check's count)
at = [f for a, b in keeps for f in range(a, b + 1)]
guess = len(rec) - drawn


def miss(step):
    pairs = [(mine[i], rec[at[i] + step]) for i in range(len(at)) if 0 <= at[i] + step < len(rec)]
    if len(pairs) < len(at) * 0.9:
        return 1e9
    ma = sum(a for a, _ in pairs) / len(pairs)
    mb = sum(b for _, b in pairs) / len(pairs)
    return sum(abs((a - ma) - (b - mb)) for a, b in pairs) / len(pairs)


step = min(range(guess - 10, guess + 11), key=miss)
print("the recording: %d frames; the check counted %d drawn and kept %d; the step %d (by the counts alone %d), its miss %.2f (one frame off: %.2f, %.2f)"
      % (len(rec), drawn, kept, step, guess, miss(step), miss(step - 1), miss(step + 1)))

# 3. the kept frames with the sound of just those frames under them
cuts = []
for i, (a, b) in enumerate(keeps):
    cuts.append("[0:a]atrim=start=%.6f:end=%.6f,asetpts=PTS-STARTPTS[a%d]" % ((a + step) / FPS, (b + 1 + step) / FPS, i))
graph = ";".join(cuts) + ";" + "".join("[a%d]" % i for i in range(len(keeps))) + "concat=n=%d:v=0:a=1[a]" % len(keeps)
out = here / "town_cage_ride_sound.mp4"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(movie), "-framerate", str(FPS), "-i", str(frames / "f_%05d.png"),
                "-filter_complex", graph, "-map", "1:v", "-map", "[a]", "-c:v", "libx264", "-preset", "slow", "-crf", "23",
                "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", "-shortest", str(out)], check=True)
print(out.name, "%.1f s, %.1f MB" % (kept / FPS, out.stat().st_size / 1e6))

# 4. the contact sheet: each key frame cut to the middle of the screen, where he is, with its time in the film and what is in it
COLS = 6
PAD = 10
LABEL = 52
BOX = (393, 100, 873, 470)
cw, ch = 400, 308
rows = (len(keys) + COLS - 1) // COLS
sheet = Image.new("RGB", (PAD + COLS * (cw + PAD), PAD + rows * (ch + LABEL + PAD)), (12, 10, 20))
draw = ImageDraw.Draw(sheet)
try:
    font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 14)
except OSError:
    font = ImageFont.load_default()
for i, (f, what) in enumerate(keys):
    im = Image.open(pngs[min(f, len(pngs) - 1)]).convert("RGB").crop(BOX).resize((cw, ch), Image.LANCZOS)
    x = PAD + (i % COLS) * (cw + PAD)
    y = PAD + (i // COLS) * (ch + LABEL + PAD)
    sheet.paste(im, (x, y))
    draw.text((x + 2, y + ch + 6), "%.2f s" % (f / FPS), fill=(140, 170, 180), font=font)
    # (a long line in two)
    words = what.split(" ")
    line1 = ""
    while words and draw.textlength(line1 + " " + words[0], font=font) < cw - 4:
        line1 = (line1 + " " + words.pop(0)).strip()
    draw.text((x + 2, y + ch + 22), line1, fill=(206, 240, 228), font=font)
    draw.text((x + 2, y + ch + 37), " ".join(words), fill=(206, 240, 228), font=font)
sheet.save(here / "town_cage_ride_sound_sheet.png")
print("town_cage_ride_sound_sheet.png", sheet.size, "%d key frames" % len(keys))
for line in re.findall(r"CAGERIDE FILM: .*", log):
    print(line)
