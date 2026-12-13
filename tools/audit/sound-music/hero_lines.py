# Audit: each hero's spoken lines (voices.json quips, arrival, cavein, eyrie, holdFalls) against his recorded ones.
import json, os
G = os.path.join(os.path.dirname(__file__), '../../../godot')
v = json.load(open(f'{G}/assets/voices/voices.json')); Q = v['quips']; H = v['hero']
def flat(x):
    if isinstance(x, list): return x
    if isinstance(x, dict): return [t for y in x.values() for t in flat(y)]
    return [x]
for c in ['warrior', 'ranger', 'mage', 'warlock', 'tinkerer', 'brawler']:
    common = set(flat(Q['word'])) | set(flat(Q['weapon'])) | set(flat(Q['attr'])) | set(Q['any']) | set(flat(Q['boss']))
    own = set(flat(Q['cls'].get(c, []))) | set(flat(v['arrival'].get(c, []))) | {v['cavein'].get(c)} | {v['eyrie'].get(c)} | {v['holdFalls'].get(c)}
    own.discard(None)
    skills = set(flat(Q['skill']))
    have = H.get(c, {})
    un_c = sorted(t for t in common if t not in have); un_o = sorted(t for t in own if t not in have)
    un_s = sorted(t for t in skills if t not in have)
    print(f"{c}\tcommon {len(common)} unvoiced {len(un_c)}\town {len(own)} unvoiced {len(un_o)} {un_o[:6]}\tskill-lines {len(skills)} (all classes') unvoiced for him {len(un_s)}")
    if c == 'warrior': print('  e.g. common unvoiced:', un_c[:12])
