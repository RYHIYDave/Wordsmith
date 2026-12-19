# The reaping creatures' sheets already made, laid again in rows (rows.py) with every picture as it is: no painting again.
#   python3 tools/reap5/relay.py            lays again every godot/assets/words/reap5_<name>.png wider than 4096 (and its .json)
#   python3 tools/reap5/relay.py --check <old dir>
#                                           every picture of every sheet compared dot for dot (RGBA) with the same picture on
#                                           the old sheets in <old dir> (reap5_<name>.png and .json as they were), and its feet
import sys, os, json, glob
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rows import lay, MAX
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = ROOT + '/godot/assets/words'


def relay(path):
    im = Image.open(path)
    if im.width <= MAX and im.height <= MAX:
        return
    im = im.convert('RGBA')
    jp = path[:-4] + '.json'
    d = json.load(open(jp))
    pics = d['pics']
    at, size = lay([(p['w'], p['h']) for p in pics])
    sheet = Image.new('RGBA', size, (0, 0, 0, 0))
    for p, (x, y) in zip(pics, at):
        sheet.paste(im.crop((p['x'], p['y'], p['x'] + p['w'], p['y'] + p['h'])), (x, y))
        p['x'], p['y'] = x, y
    sheet.save(path, optimize=True)
    json.dump(d, open(jp, 'w'))
    print(os.path.basename(path), im.size, '->', size)


def check(old_dir):
    bad = n = 0
    for path in sorted(glob.glob(old_dir + '/reap5_*.png')):
        name = os.path.basename(path)
        old, new = Image.open(path).convert('RGBA'), Image.open(OUT + '/' + name).convert('RGBA')
        oj, nj = json.load(open(path[:-4] + '.json')), json.load(open(OUT + '/' + name[:-4] + '.json'))
        same_rest = {k: v for k, v in oj.items() if k != 'pics'} == {k: v for k, v in nj.items() if k != 'pics'}
        wrong = 0 if same_rest and len(oj['pics']) == len(nj['pics']) else 1
        for a, b in zip(oj['pics'], nj['pics']):
            n += 1
            if any(a[k] != b[k] for k in ('w', 'h', 'ax', 'ay', 'dn')) or \
                    old.crop((a['x'], a['y'], a['x'] + a['w'], a['y'] + a['h'])).tobytes() != new.crop((b['x'], b['y'], b['x'] + b['w'], b['y'] + b['h'])).tobytes():
                wrong += 1
        bad += wrong
        print('REAP5 SHEET %s %s -> %s: %d pictures, %d different%s' % (name, old.size, new.size, len(nj['pics']), wrong,
              '' if new.width <= MAX and new.height <= MAX else ' (STILL OVER %d)' % MAX))
    print('REAP5 SHEETS: %d pictures compared, %d different' % (n, bad))
    return bad == 0


if __name__ == '__main__':
    if '--check' in sys.argv:
        sys.exit(0 if check(sys.argv[sys.argv.index('--check') + 1]) else 1)
    for path in sorted(glob.glob(OUT + '/reap5_*.png')):
        relay(path)
