# The sounds of the Princess's fight film, listed: python3 tools/princess_sounds.py <the check's --soundlog json> <first frame of the film> <out.json> [end frame of the fight]
import collections, json, sys
D = json.load(open(sys.argv[1])); F0 = int(sys.argv[2])
HERS = {'pswan_rear': 'her ring rears up round her', 'pswan_burst': 'her ring bursts', 'pswan_off': 'the flock runs and takes off', 'pswan_wind': 'the wind over the grass, before the arrowhead', 'pswan_vee': 'the arrowhead goes through', 'pswan_lift': 'they lift her', 'pswan_swing': 'she swings low', 'pswan_fall': 'she comes down hard', 'pswan_hush': 'the lamps go out', 'pswan_rise': 'she bursts up', 'pswan_mourn': 'her end', 'pswan_struck': 'she is struck: feathers', 'princess_roar': 'her fight begins', 'pswan_hoof': "the ghost horse's hooves come down"}
BIRDS = {'pswan_neck': 'the first neck goes up', 'pswan_open': 'the largest heap opens', 'pswan_all': 'all eleven hiss at once', 'pswan_allup': 'up they go', 'pswan_hiss': 'a bird called to be her spear hisses', 'pswan_dart': 'the spear flies', 'pswan_wing': 'a wing strikes him', 'pswan_down': 'a bird goes down', 'pswan_heads': 'all their heads turn'}
out = []; n = collections.Counter()
for e in D['log']:
    t = (e['at'] - F0) / 30
    if t < 0: continue
    who = HERS.get(e['name']) or BIRDS.get(e['name']) or ('the hero' if e['name'] != 'rare' else 'the loot')
    side = 'she' if e['name'] in HERS else 'her birds' if e['name'] in BIRDS else 'the hero'; n[side, e['name']] += 1
    out.append({'t': round(t, 2), 'name': e['name'], 'file': e['file'], 'pitch': e.get('pitch', 1), 'db': round(e['db'], 1), 'who': who})
json.dump(out, open(sys.argv[3], 'w'), indent=0); T = out[-1]['t']
for s in ['she', 'her birds', 'the hero']: print('%s: %.2f a second' % (s, sum(v for k, v in n.items() if k[0] == s) / T), [(k[1], v) for k, v in n.most_common() if k[0] == s])
