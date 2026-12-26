# The warnings of the Fleshmancer with one great arm on one page, each at half its time (`--only=onearm --what=allsigns --shots=<dir>` leaves sign_<move>_5.png):
#   python3 tools/flesh_onearm_signs.py <dir> <out.jpg>
import os, sys
from PIL import Image, ImageDraw, ImageFont
d, out = sys.argv[1:3]
N = [('swing', 'the swing'), ('throw', 'the throw'), ('rib', 'the rib'), ('burst', 'one of his dead swells: there he comes out'), ('topples', 'and there his arm falls'), ('slap', 'one of his two hands'), ('crack', 'the floor splits to one far off'), ('leap', 'the leap off his one hand'),
     ('swims', 'under a vessel: there he comes up'), ('beat', 'the beat along the vessels'), ('bite', 'a vessel torn loose: there it comes down')]
w, h, c = 844, 390, 3; P = [(q, Image.open(f'{d}/sign_{n}_5.png').convert('RGB')) for n, q in N if os.path.exists(f'{d}/sign_{n}_5.png')]; S = Image.new('RGB', (c * w, -(-len(P) // c) * h), (16, 12, 24)); f = ImageFont.load_default(20)
for k, (q, im) in enumerate(P):
    # (a part of the picture, the hero and he in it, a third larger)
    x, y = 190, 70; im = im.crop((x, y, x + 886, y + 409)).resize((w, h), Image.LANCZOS); g = ImageDraw.Draw(im); t = g.textlength(q, font=f); g.rectangle([0, h - 30, t + 18, h], fill=(16, 12, 24)); g.text((9, h - 27), q, fill=(236, 226, 240), font=f); S.paste(im, ((k % c) * w, (k // c) * h))
S.save(out, quality=90); print(S.size, len(P))
