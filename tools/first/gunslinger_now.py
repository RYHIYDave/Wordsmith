# TODAY'S PICTURES OUT OF THE GAME'S OWN SHEETS, one dot to a dot, cut out: for holding the Gunslinger drawn large beside them.
#   python3 tools/first/gunslinger_now.py <out folder>
import json, sys
import numpy as np
from PIL import Image
A = 'godot/assets/'; out = sys.argv[1]
def rgba(c): c = c.lstrip('#'); return tuple(int(c[i:i+2], 16) for i in range(0, len(c), 2)) + ((255,) if len(c) == 6 else ())
def cut(where, pack=None, frame=0, inks=None):
    d = json.load(open(A + where + '.json')); folder = A + where.rsplit('/', 1)[0] + '/'
    if pack:
        p = next(k for k in d['packs'] if k['name'] == pack); x, y, w, h, part = p['frames'][min(frame, len(p['frames']) - 1)][:5]; im = Image.open(folder + p['sheet'])
    else:
        s, x, y, w, h, part = d['frames'][frame][:6]; im = Image.open(folder + d['sheets'][s])
    im = im.crop((x, y, x + w, y + h)); q = d.get('inks')
    if q and im.mode in ('L', 'P', 'LA'):
        q = q['low'] if isinstance(q, dict) else q; a = np.asarray(im.getchannel(0)); pal = np.zeros((256, 4), np.uint8)
        for i, c in enumerate(q[:256]): v = rgba(c); pal[i] = v if len(v) == 4 else v + (255,)
        if isinstance(d['inks'], list) and len(q[0].lstrip('#')) == 8: pass
        alpha = np.asarray(im.getchannel(1)) if im.mode == 'LA' else None; o = pal[a].copy()
        if alpha is not None: o[..., 3] = np.where(alpha > 0, np.minimum(o[..., 3], alpha), 0)
        im = Image.fromarray(o, 'RGBA')
    return im.convert('RGBA'), d['parts'][part]
if __name__ == '__main__':
    for name, args in {'now_stand_frontL': ('heroes/spellslinger_anew', 'stand:3', 10), 'now_stand_back': ('heroes/spellslinger_anew', 'stand:1', 10), 'now_run_frontL': ('heroes/spellslinger_anew', 'run:3', 3), 'now_run_side': ('heroes/spellslinger_anew', 'run:7', 3), 'demon': ('heroes/demon-anew', 'stand:3', 4), 'kknight': ('monsters/kknight', None, 0)}.items():
        im, part = cut(*args); im.save(f'{out}/{name}.png'); print(name, im.size, im.mode, {k: part[k] for k in ('ax', 'ay', 'density')})
