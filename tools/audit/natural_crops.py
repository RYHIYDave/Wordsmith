"""4x crops of single frames side by side, labelled: hero groups (lens/at with packs), lens/at figures and townsfolk lists.
  python3 crops.py <out.png> <title> <spec>... ; spec = kind:json:side:list:frame:label (kind hero|lensat|town; town: list name
  in place of side and list, as town:json:name:-:frame:label)"""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont
OUT, TITLE = sys.argv[1], sys.argv[2]
F = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 13)
B = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 15)
K = 4
cells = []
for spec in sys.argv[3:]:
    kind, J, s, l, i, lab = spec.split(':', 5)
    d = json.load(open(J)); D = os.path.dirname(J)
    if kind == 'town':
        L = [x for x in d['lists'] if x['name'] == s.replace('|', ':')][0]
        f = d['frames'][L['at'][int(i)]]
        p = d['parts'][f[5]]; im = Image.open(os.path.join(D, d['sheets'][f[0]])).convert('RGBA').crop((f[1], f[2], f[1] + f[3], f[2] + f[4]))
    else:
        s, l, i = int(s), int(l), int(i)
        if kind == 'hero':
            key = [k for k in d['keys'] if k['place'] == 'dungeon']
            key = sorted(key, key=lambda k: k['vet'])[0] if key else d['keys'][0]
            ki = d['keys'].index(key)
            at = key['at']; idx = None
            for n in range(0, len(at), 4):
                if at[n] == s and at[n + 1] == l and at[n + 2] == i: idx = at[n + 3]
            if idx is not None:
                f = d['frames'][idx]; p = d['parts'][f[5]]
                im = Image.open(os.path.join(D, d['sheets'][f[0]])).convert('RGBA').crop((f[1], f[2], f[1] + f[3], f[2] + f[4]))
            else:
                for pk in d.get('packs', []):
                    pa = pk['at']
                    for n in range(0, len(pa), 5):
                        if pa[n] == ki and pa[n + 1] == s and pa[n + 2] == l and pa[n + 3] == i:
                            x, y, w, h, part = pk['frames'][pa[n + 4]]; p = d['parts'][part]
                            im = Image.open(os.path.join(D, pk['sheet'])).convert('RGBA').crop((x, y, x + w, y + h))
        else:
            at = d['lens'] and d['at']
            for n in range(0, len(at), 4):
                if at[n] == s and at[n + 1] == l and at[n + 2] == i: idx = at[n + 3]
            f = d['frames'][idx]; p = d['parts'][f[5]]
            im = Image.open(os.path.join(D, d['sheets'][f[0]])).convert('RGBA').crop((f[1], f[2], f[1] + f[3], f[2] + f[4]))
    dd = p.get('density', 1)
    big = im.resize((int(im.width / dd * K), int(im.height / dd * K)), Image.NEAREST)
    bg = Image.new('RGBA', big.size, (44, 44, 58, 255)); bg.alpha_composite(big)
    small = im.resize((max(1, int(im.width / dd)), max(1, int(im.height / dd))), Image.NEAREST)
    cells.append((lab, bg, small))
W = sum(max(c[1].width, 190) + 16 for c in cells) + 16
H = max(c[1].height for c in cells) + 80
out = Image.new("RGBA", (max(W, 1100), H), (24, 24, 32, 255)); dr = ImageDraw.Draw(out)
dr.text((10, 8), TITLE, font=B, fill=(235, 235, 245, 255))
x = 16
for lab, bg, small in cells:
    dr.text((x, 34), lab, font=F, fill=(200, 220, 230, 255))
    out.alpha_composite(bg, (x, 56))
    sb = Image.new('RGBA', small.size, (44, 44, 58, 255)); sb.alpha_composite(small)
    out.alpha_composite(sb, (x + bg.width - small.width, 56 + bg.height - small.height))
    x += max(bg.width, 190) + 16
out.save(OUT); print(OUT, out.size)
