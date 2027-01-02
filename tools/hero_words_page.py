#!/usr/bin/env python3
"""THE SIX WORDS, FOR A LOOK: python3 tools/hero_words_page.py <pictures> <out dir> <notes.html>
One page: each word's rune, its two texts, a picture of it in front and behind (film_hero_words.gd), then a strip of their melds' runes, then how strong they are in a few plain lines (notes.html)."""
import base64, io, json, os, sys, zlib
from PIL import Image
pics, out, notes = sys.argv[1], sys.argv[2], open(sys.argv[3], encoding='utf-8').read()
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'godot', 'assets', 'words')
W = json.load(open(R + '/class_words.json', encoding='utf-8'))['words']; T = json.load(open(R + '/runes_carved.json')); BIN = open(R + '/runes_carved.bin', 'rb').read()
# word, its hero, who is pictured, the front picture(s), the behind picture(s), what is seen in each
LIST = [
 ('lurking', 'Assassin', 'assassin', ['lurking_front_before', 'lurking_front_03'], ['lurking_behind_before', 'lurking_behind_03'], 'Left: six lights at the feet, one for each second waited. Right: the blow.', 'Left: two seconds are over, blades of light turn at the feet. Right: the critical hit.'),
 ('defiant', 'Gladiator', 'gladiator', ['defiant_front_03'], ['defiant_behind_06'], 'One spike of light for each enemy near.', 'One plate of light for each enemy near.'),
 ('dueling', 'Spellslinger', 'spellslinger', ['dueling_front_04'], ['dueling_behind_04', 'dueling_behind_06'], 'Two bolts of light meet on an enemy standing alone.', 'Left: the sun hangs over the enemy called out. Right: that enemy is hit.'),
 ('ruthless', 'Cannoneer', 'cannoneer', ['ruthless_front_before', 'ruthless_front_04'], ['ruthless_behind_07'], 'Left: a blade hangs over every enemy that is slowed or held. Right: the hit, and the blade drops.', 'The blades hang there while the 4 seconds last.'),
 ('vengeful', 'Cleric', 'cleric', ['vengeful_front_06'], ['vengeful_behind_08'], 'The damage taken bursts out of every enemy hit.', 'The enemy that hit her is struck back.'),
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
# THE MELDS: each of the six with Power, Flame and Frost
H = json.load(open(R + '/hero_melds.json', encoding='utf-8'))['words']
def melds():
    r = ''
    for q in LIST:
        for o in ('power', 'fire', 'frost'):
            k, = [k for k, v in H.items() if v['of'] == [q[0], o]]
            r += f'<figure><img src="{rune(k)}" alt=""><b>{H[k]["name"]}</b></figure>'
    return f'<section><h2>Their melds</h2><p class=lead>210 new melds: every one of the six melds with every other word.</p><div class=runes>{r}</div></section>'
body = ''
for w, hero, h, a, b, sa, sb in LIST:
    D = W[w]
    body += f'<section><header><img src="{rune(w)}" alt=""><div><h2>{D["name"]}</h2><p>The {hero}’s word</p></div></header><div class=two>' + ''.join(
        f'<figure><img src="{shot(h, fs)}" alt="{t}"><figcaption><b>{n}</b><span>{t}</span><small>{see}</small></figcaption></figure>' for n, fs, t, see in ((D['front'], a, D['frontText'], sa), (D['behind'], b, D['behindText'], sb))) + '</div></section>'
html = '''<!DOCTYPE html><html lang=en><head><meta charset=utf-8><title>The six words, for a look</title>
<meta name="claude:search" content="Six new words for attacks in a pixel-art action game: each with its carved rune, what it does in front of and behind an attack, pictures of it at work, and some of its melds.">
<meta name=viewport content="width=device-width,initial-scale=1"><link rel=stylesheet href="https://fonts.googleapis.com/css2?family=Pixelify+Sans:wght@600&family=Barlow:wght@400;600;700&display=swap"><style>
:root{color-scheme:dark;--bg:#1d1838;--band:#2a2350;--ink:#f3f0ff;--soft:#c3bde4;--cy:#9ff6ff}*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:600 20px/1.35 Barlow,Arial,sans-serif;overflow-x:clip}h1,h2,h3{font-family:"Pixelify Sans",Barlow,Arial,sans-serif;font-weight:600;line-height:1.05;margin:0;font-variant-ligatures:none}
.top{padding:28px 24px 22px;max-width:1240px;margin:auto}h1{font-size:clamp(34px,6vw,58px)}.top p{margin:10px 0 0;color:var(--soft);font-size:21px;max-width:60ch}
section{padding:22px 24px 26px}section:nth-of-type(odd){background:var(--band)}section>*{max-width:1192px;margin-inline:auto}header{display:flex;gap:18px;align-items:center;margin-bottom:16px}
header img{width:96px;height:96px;image-rendering:pixelated}h2{font-size:clamp(34px,5vw,50px)}header p{margin:4px 0 0;color:var(--soft)}.two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:22px}
figure{margin:0}figure img{width:100%;display:block;image-rendering:pixelated}figcaption b{display:block;font:600 28px/1.1 "Pixelify Sans",Barlow,sans-serif;color:var(--cy);margin:12px 0 6px;font-variant-ligatures:none}figcaption span{display:block;font-size:22px;line-height:1.3}figcaption small{display:block;margin-top:8px;font-size:17px;font-weight:400;color:var(--soft)}
.lead{margin:6px auto 18px;font-size:22px}.runes{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:20px 12px;text-align:center}.runes img{width:100%;max-width:144px;margin:auto}.runes b{display:block;margin-top:6px;font-size:21px;line-height:1.1}
.say ul{padding:0;list-style:none}.say li{max-width:62ch;margin:12px 0;font-weight:400}.say b{color:var(--cy)}@media(max-width:600px){.two{grid-template-columns:1fr}.runes{grid-template-columns:repeat(3,minmax(0,1fr))}}
</style></head><body><div class=top><h1>The six words, for a look</h1><p>''' + notes.split('<!--more-->')[0].strip() + '</p></div>' + body + melds() + '<section class=say><h2>How strong they are</h2>' + notes.split('<!--more-->')[1].strip() + '</section></body></html>'
os.makedirs(out, exist_ok=True); open(out + '/index.html', 'w', encoding='utf-8').write(html); print(len(html) // 1024, 'KB')
