"""A boss's entrance, from the game's own frames: the films and the sheets (BOSS INTROS; docs/audit/2026-12-20/boss-intros/HOW_TO_ADD.md).
python3 tools/boss_intro_film.py <run dir> <name> <first frame> <framing gone frame> <seconds to the fight> <out dir>
  <run dir>: the check's shots dir (its film/ of frames f<frame>.png, the phone's size; <name>.avi beside them for the sound, Godot's
  --write-movie, if there is one). Frames are the game's frames drawn (Engine.get_frames_drawn), 30 a second.
Makes in <out dir>:
  <name>_intro.mp4    2 s before the entrance to 4 s into the fight
  <name>_for_him.mp4  1.2 s before the bars come on to 1.5 s after they go (WS_FILM_LEAD=<s>: that many seconds before them
                      instead, for a boss seen at his work as the hero walks up; WS_FILM_TO=fight: to 1.5 s after the fight begins;
                      WS_FILM_AFTER=<s>: so many seconds after instead of 1.5)
  <name>_sheet.png    12 frames evenly through the entrance, 2 across, each 633x292, its time on it
  <name>_dense.png    ten frames a second for the entrance's first 2 s, then five a second to its end and half a second past it,
                      4 across, each 422 wide, the time since the bars came on on each ("+0.3 s")
"""
import sys, os, subprocess
from PIL import Image, ImageDraw, ImageFont

d, name, a, off, long, out = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), float(sys.argv[5]), sys.argv[6]
os.makedirs(out, exist_ok=True)
fd = os.path.join(d, 'film')
have = sorted(int(f[1:7]) for f in os.listdir(fd) if f.startswith('f'))
fight = a + round(long * 30)
if off < 0:
    off = fight + 27


def frame(n):
    n = min(max(n, have[0]), have[-1])
    return os.path.join(fd, 'f%06d.png' % n)


def film(s0, s1, mp4):
    s0, s1 = max(have[0], s0), min(have[-1], s1)
    lst = os.path.join(d, 'list_%s.txt' % os.path.basename(mp4))
    with open(lst, 'w') as f:
        for n in range(s0, s1 + 1):
            f.write("file '%s'\nduration %.6f\n" % (frame(n), 1 / 30))
    avi = os.path.join(d, name + '.avi')
    cmd = ['ffmpeg', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', lst]
    if os.path.exists(avi):
        cmd += ['-ss', '%.4f' % (s0 / 30), '-t', '%.4f' % ((s1 - s0 + 1) / 30), '-i', avi, '-map', '0:v', '-map', '1:a', '-c:a', 'aac', '-b:a', '128k']
    cmd += ['-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2:flags=neighbor,fps=30', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-shortest', mp4]
    subprocess.run(cmd, check=True)
    return s0, s1


try:
    FONT = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 16)
except Exception:
    FONT = ImageFont.load_default()


def sheet(ns, cols, w, label, path):
    h = round(w * Image.open(frame(ns[0])).height / Image.open(frame(ns[0])).width)
    rows = (len(ns) + cols - 1) // cols
    img = Image.new('RGB', (w * cols, h * rows), (0, 0, 0))
    dr = ImageDraw.Draw(img)
    for i, n in enumerate(ns):
        x, y = (i % cols) * w, (i // cols) * h
        img.paste(Image.open(frame(n)).convert('RGB').resize((w, h), Image.LANCZOS), (x, y))
        dr.rectangle([x + 4, y + h - 24, x + 96, y + h - 4], fill=(0, 0, 0))
        dr.text((x + 8, y + h - 22), label(n), fill=(255, 255, 255), font=FONT)
    img.save(path)


r = film(a - 60, fight + 120, os.path.join(out, name + '_intro.mp4'))
lead = float(os.environ.get('WS_FILM_LEAD', '1.2'))
end = fight if os.environ.get('WS_FILM_TO') == 'fight' else off
after = float(os.environ.get('WS_FILM_AFTER', '1.5'))
film(a - round(lead * 30), end + round(after * 30), os.path.join(out, name + '_for_him.mp4'))
sheet([a + round(i * (fight - a) / 11) for i in range(12)], 2, 633, lambda n: '%.2f s' % ((n - a) / 30), os.path.join(out, name + '_sheet.png'))
dense = [a + k * 3 for k in range(21)] + list(range(a + 66, fight + 16, 6))
sheet(dense, 4, 422, lambda n: '+%.1f s' % ((n - a) / 30), os.path.join(out, name + '_dense.png'))
print('film frames %d..%d; entrance %d..%d (%.2f s); framing gone at %d; %d dense frames' % (r[0], r[1], a, fight, (fight - a) / 30, off, len(dense)))
