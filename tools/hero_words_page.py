#!/usr/bin/env python3
"""THE SIX WORDS, FOR A LOOK: python3 tools/hero_words_page.py <pictures> <out dir> <notes.html> <logs...>
One page: each word's rune, its two texts, a picture of it in front and behind (film_hero_words.gd), then the measures (check_hero_words.gd) beside Power and Flame, then what is weak."""
import base64, collections, io, json, os, struct, sys, zlib
from PIL import Image
pics, out, notes, logs = sys.argv[1], sys.argv[2], open(sys.argv[3], encoding='utf-8').read(), sys.argv[4:]
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'godot', 'assets', 'words')
W = json.load(open(R + '/class_words.json', encoding='utf-8'))['words']; T = json.load(open(R + '/runes_carved.json')); BIN = open(R + '/runes_carved.bin', 'rb').read()
# word, its hero, who is pictured, the front picture(s), the behind picture(s), what is seen in each
LIST = [
 ('lurking', 'Assassin', 'assassin', ['lurking_front_before', 'lurking_front_03'], ['lurking_behind_before', 'lurking_behind_03'], 'Left: six lights at the feet, one for each second waited. Right: the blow.', 'Left: two seconds are over, blades of light turn at the feet. Right: the critical hit.'),
 ('defiant', 'Gladiator', 'gladiator', ['defiant_front_03'], ['defiant_behind_06'], 'One spike of light for each enemy near.', 'One plate of light for each enemy near.'),
 ('dueling', 'Spellslinger', 'spellslinger', ['dueling_front_04'], ['dueling_behind_04', 'dueling_behind_06'], 'A cross of light on an enemy standing alone.', 'Left: the sun hangs over the enemy called out. Right: that enemy is hit.'),
 ('ruthless', 'Cannoneer', 'cannoneer', ['ruthless_front_07'], ['ruthless_behind_07'], 'A point of light over every enemy that is slowed or held.', 'The points of light show while the 4 seconds last.'),
 ('vengeful', 'Cleric', 'cleric', ['vengeful_front_06'], ['vengeful_behind_05'], 'The damage taken bursts out of every enemy hit.', 'The enemy that hit her is struck back.'),
 ('unholy', 'Demon', 'warrior', ['unholy_front_05'], ['unholy_behind_08'], 'A dark cut, and a dark ring closes for the life it costs. (Shown with the Warrior.)', 'The pool, and a drop over each enemy in the pool. (Shown with the Warrior.)'),
]
def uri(im, kind='PNG', **k):
    b = io.BytesIO(); im.save(b, kind, **k); return f"data:image/{kind.lower()};base64," + base64.b64encode(b.getvalue()).decode()
def rune(w):
    i = T['sizes'].index(96); a = T['at'][w]; n = 96
    return uri(Image.frombytes('RGBA', (n, n), zlib.decompress(BIN[a[i * 2]:a[i * 2] + a[i * 2 + 1]])).resize((192, 192), 0), optimize=True)
def shot(h, fs):
    w = 400 if len(fs) == 1 else 198; im = Image.new('RGB', (400, 220), '#9ff6ff')
    for i, f in enumerate(fs):
        p = Image.open(f'{pics}/{h}/{f}.png').convert('RGB'); x, y = p.size[0] // 2 - (20 if len(fs) == 1 else 12), p.size[1] // 2 - 8
        # (the enemy called out stands to his right)
        if f.startswith('dueling_behind'): x += 46
        im.paste(p.crop((x - w // 2, y - 110, x - w // 2 + w, y + 110)), (i * 202, 0))
    return uri(im.resize((800, 440), 0), 'JPEG', quality=86)
M = {k: collections.defaultdict(list) for k in ('HWFRONT', 'HWBEHIND', 'HWSPARE')}
for f in logs:
    for l in open(f, errors='replace'):
        k = l.split(' ', 1)[0]
        if k in M: d = json.loads(l.split(' ', 1)[1]); M[k][d['word'], d['lv'], d['scene']].append(d['k'])
def table(k, names, title):
    cols = [(l, s) for s in ('one', 'crowd', 'boss') for l in (10, 20, 50)]
    h = ''.join(f'<th colspan=3>{n}</th>' for n in ('One enemy', 'A crowd of 8', 'A boss'))
    r = f'<h3>{title}</h3><div class=scroll><table><thead><tr><th class=name rowspan=2>Word</th>{h}</tr><tr>' + ''.join(f'<th>{l}</th>' for _, l in [(0, c[0]) for c in cols]) + '</tr></thead><tbody>'
    for w, n in names:
        v = [M[k].get((w, *c)) for c in cols]; r += f'<tr class={"new" if w in W else "old"}><td class=name>{n}</td>' + ''.join('<td>–</td>' if not x else f'<td>{(max(1, sum(x) / len(x)) if (w, k) == ("lurking", "HWFRONT") else sum(x) / len(x)):.1f}</td>' for x in v) + '</tr>'
    return r + '</tbody></table></div>'
body = ''
for w, hero, h, a, b, sa, sb in LIST:
    D = W[w]
    body += f'<section><header><img src="{rune(w)}" alt=""><div><h2>{D["name"]}</h2><p>The {hero}’s word</p></div></header><div class=two>' + ''.join(
        f'<figure><img src="{shot(h, fs)}" alt="{t}"><figcaption><b>{n}</b><span>{t}</span><small>{see}</small></figcaption></figure>' for n, fs, t, see in ((D['front'], a, D['frontText'], sa), (D['behind'], b, D['behindText'], sb))) + '</div></section>'
names = [('power', 'Power'), ('fire', 'Flame')] + [(q[0], W[q[0]]['name']) for q in LIST]; back = [('power', 'of Power'), ('fire', 'of Flame')] + [(q[0], W[q[0]]['behind']) for q in LIST]
html = '''<!DOCTYPE html><html lang=en><head><meta charset=utf-8><title>The six words, for a look</title>
<meta name="claude:search" content="Six new words for attacks in a pixel-art action game: each with its carved rune, what it does in front of and behind an attack, pictures of it at work, and a table of how strong it is beside two older words.">
<meta name=viewport content="width=device-width,initial-scale=1"><link rel=stylesheet href="https://fonts.googleapis.com/css2?family=Pixelify+Sans:wght@600&family=Barlow:wght@400;600;700&display=swap"><style>
:root{color-scheme:dark;--bg:#1d1838;--band:#2a2350;--ink:#f3f0ff;--soft:#c3bde4;--cy:#9ff6ff}*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:600 20px/1.35 Barlow,Arial,sans-serif;overflow-x:clip}h1,h2,h3{font-family:"Pixelify Sans",Barlow,Arial,sans-serif;font-weight:600;line-height:1.05;margin:0;font-variant-ligatures:none}
.top{padding:28px 24px 22px;max-width:1240px;margin:auto}h1{font-size:clamp(34px,6vw,58px)}.top p{margin:10px 0 0;color:var(--soft);font-size:21px;max-width:60ch}
section{padding:22px 24px 26px}section:nth-of-type(odd){background:var(--band)}section>*{max-width:1192px;margin-inline:auto}header{display:flex;gap:18px;align-items:center;margin-bottom:16px}
header img{width:96px;height:96px;image-rendering:pixelated}h2{font-size:clamp(34px,5vw,50px)}header p{margin:4px 0 0;color:var(--soft)}.two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:22px}
figure{margin:0}figure img{width:100%;display:block;image-rendering:pixelated}figcaption b{display:block;font:600 28px/1.1 "Pixelify Sans",Barlow,sans-serif;color:var(--cy);margin:12px 0 6px;font-variant-ligatures:none}figcaption span{display:block;font-size:22px;line-height:1.3}figcaption small{display:block;margin-top:8px;font-size:17px;font-weight:400;color:var(--soft)}
h3{font-size:30px;margin:26px auto 10px}.scroll{overflow-x:auto}table{border-collapse:collapse;width:100%;font-size:21px;font-variant-numeric:tabular-nums}th{font-size:17px;color:var(--soft);padding:4px 8px}td{padding:7px 8px;text-align:center;border-top:1px solid #4a417a}.name{text-align:left;white-space:nowrap}.old td{color:var(--soft)}.new .name{color:var(--cy)}
.say p,.say li{max-width:68ch}.say ul{padding-left:22px}.say li{margin:8px 0}@media(max-width:600px){.two{grid-template-columns:1fr}td,th{padding:6px 5px}}
</style></head><body><div class=top><h1>The six words, for a look</h1><p>''' + notes.split('<!--more-->')[0].strip() + '</p></div>' + body + '<section class=say><h2>How strong they are</h2><p>Damage with the word, against the same hero with no word: 1.0 is no change, 2.0 is twice the damage. Hero levels 10, 20 and 50.</p>' + table('HWFRONT', names, 'In front: that attack') + table('HWBEHIND', back, 'Behind: the whole fight') + notes.split('<!--more-->')[1] + '</section></body></html>'
os.makedirs(out, exist_ok=True); open(out + '/index.html', 'w', encoding='utf-8').write(html); print(len(html) // 1024, 'KB')
