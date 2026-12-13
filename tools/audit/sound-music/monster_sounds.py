# Audit: each monster kind's sounds as monster.gd wires them, against the files in godot/assets/sound.
import re, os, sys, csv
G = os.path.join(os.path.dirname(__file__), '../../../godot')
src = open(f'{G}/scripts/monster.gd').read()
def table(name):
    m = re.search(r'const %s := \{(.*?)\n\}' % name, src, re.S) or re.search(r'const %s := \{(.*?)\}' % name, src, re.S)
    body = re.sub(r'#[^\n]*', '', m.group(1))
    return dict(re.findall(r'"([a-z0-9_]+)":\s*"([A-Za-z0-9_]+)"', body))
VOICE, ATK, BOSS = table('VOICE'), table('ATK'), table('BOSS_VOICE')
names = set()
for f in os.listdir(f'{G}/assets/sound'):
    m = re.match(r'(.+)_(\d+)\.mp3$', f)
    if m: names.add(m.group(1))
def has(n): return 'yes' if n in names else 'NO FILE'
kinds = [l.split('\t') for l in open(sys.argv[1]).read().strip().split('\n')]
extra = [['climber','2','-','Wall climber'],['mite','?','-','Mite'],['beast','?','-','Bone beast'],['golem','?','-','Golem'],['guardian','?','-','Guardian'],['wsboss','final','-','The Twisted Wordsmith']]
w = csv.writer(sys.stdout, delimiter='\t')
w.writerow(['kind','floors','name','voice family','wake','hurt','death','attack sound','attack file','boss voice','boss roar','boss hurt','boss death'])
for k, fl, _, nm in kinds + extra:
    v = VOICE.get(k, ''); a = ATK.get(k, ''); b = BOSS.get(k, '')
    w.writerow([k, fl, nm, v or '-',
        has(v+'_aggro') if v else '-', has(v+'_hurt') if v else '-', has(v+'_death') if v else '-',
        a or '(default atkBones)', has(a or 'atkBones'), b or '-',
        has(b+'_roar') if b else '-', has(b+'_hurt') if b else '-', has(b+'_death') if b else '-'])
