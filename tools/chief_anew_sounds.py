#!/usr/bin/env python3
"""WHAT A FILM OF HIS FIGHT SOUNDS LIKE, WRITTEN DOWN: python3 tools/chief_anew_sounds.py <run's folder> <film.mp4> <out folder>
<run> as tools/chief_anew_film.py takes it, with heard.json (check_chief_anew.gd --soundlog=<run>/heard.json) and heard_MusicOut.wav. The film's first frame is
written beside it by the cutter (<film>.from). Writes sounds.json {t, name, file, pitch, db, who}, fight_music.m4a, and the table for the report."""
import json, os, re, subprocess, sys, collections
run, film, out = sys.argv[1:4]
a, n = map(int, open(film + '.from').read().split())
q = json.load(open(run + '/heard.json'))
scene_ends = int(re.search(r'CHIEFFIGHT (\d+) [\d.]+ - ', open(run + '/log.txt', errors='replace').read()).group(1))
began = int(re.search(r'CHIEFFIGHT FROM (\d+)', open(run + '/log.txt', errors='replace').read()).group(1))
src = open('godot/scripts/act1/chief_anew_fight.gd').read()
OWN = {}
for k, g, db in re.findall(r'"(chiefj?_\w+)": \["(\w+)", (-?[\d.]+)\]', src):
    # (what stands in the hall in an old one's place is told by its own name)
    k = g if g.startswith('chiefj_') else k
    OWN[(g, round(float(db), 1), k)] = 1.0
WHO = {'chiefj_grass': 'the hill, the rush, the fury: the grass goes over', 'chiefj_tear': 'his somersault: the ground rises where he will come down', 'chiefj_uproot': 'the uprooting: the tree torn out', 'chiefj_lands': 'the uprooting: the tree lands and rolls',
    'chiefj_trunk': 'his thrown tree breaks', 'chiefj_bamboo': 'his bamboo goes down', 'chiefj_stone': 'he rolls against stone', 'chiefj_end_tree': 'his end: what he holds himself by gives', 'chiefj_skulls': 'his end: the skulls roll', 'chiefj_fat': 'his roast: the fat runs into the fire',
    'chiefj_breath': 'he heaves for breath', 'chiefj_bone': 'the meal: the gnawed bone in the grass', 'chief_turf': 'a blow lost in his turf', 'chief_bare': 'a blow that lands whole on his bare hide', 'chief_gives': 'the uprooting: the ground gives round the roots', 'chief_tree_rolls': 'the uprooting: the tree rolls on',
    'chief_end_first': 'his end: the first step back', 'chief_end_second': 'his end: the second', 'chief_end_pine': 'his end: what he holds himself by groans, gives and falls', 'chief_end_sits': 'his end: he sits',
    'chief_end_breath': 'his end: his last breath', 'chief_end_settles': 'his end: his turf settles', 'chief_furrow': 'the ground torn open under him', 'chief_haunch_1': 'the meal: the haunch strikes the grass', 'chief_haunch_2': 'the meal: it bounces, softer', 'chief_swipe': 'his swipe: the tree goes round', 'chief_slam': 'his somersault: he comes down', 'chief_rush': 'his rush: he sets off', 'chief_curls': 'the hill: he draws himself in', 'chief_rolls': 'the hill: he rolls',
    'chief_crash': 'he strikes what does not give', 'chief_wood_breaks': 'his palisade or a hide goes down', 'chief_plants': 'the uprooting: his own tree driven in', 'chief_uproots': 'the uprooting: the roots give',
    'chief_throws': 'the uprooting: he throws', 'chief_tree_lands': 'the uprooting: the tree comes down', 'chief_bites': 'the meal: a bite', 'chief_meat_gone': 'the meal: it is struck out of his hand', 'chief_roars': 'the fury: his roar'}
def own(e):
    if e['name'].startswith('chiefj_'): return e['name']
    if not any('chief_anew_fight.gd:say' in b for b in e['by']): return None
    c = [(abs(p - e.get('pitch', 1)), k) for (g, db, k), p in OWN.items() if g == e['name'] and abs(db - e['db']) < 0.06]
    return min(c)[1] if c else None
def who(e):
    k = own(e)
    if k: return WHO[k]
    by = ' '.join(e['by'])
    if e['name'] in ('hurt', 'warrior_line') or e['name'].startswith('warrior_'): return "the hero's voice, struck or speaking (%s)" % e['name']
    if e['name'].startswith('troll_') or 'voice' in by: return 'his voice (%s)' % e['name']
    if re.search(r'warchief\.gd|act1\.gd|chief_anew', by): return ('his entrance (%s)' if e['at'] < scene_ends else 'he, else (%s)') % e['name']
    if 'step' in e['name']: return "the hero's steps"
    if re.search(r'hero\.gd|hit_monster|monsters?\.gd:hurt|loot|fx', by): return "the hero, his blows and what they do (%s)" % e['name']
    return 'the place (%s)' % e['name']
S = []
for e in q['log']:
    t = (e['at'] - a) / 30
    if 0 <= t < n / 30: S.append({'t': round(t, 2), 'name': own(e) or e['name'], 'file': e['file'], 'pitch': e.get('pitch', 1.0), 'db': round(e['db'], 1), 'who': who(e)})
json.dump(S, open(out + '/sounds.json', 'w'), ensure_ascii=False, indent=0)
sec = n / 30
his = [s for s in S if s['who'].startswith(('his', 'he ', 'he,', 'the hill', 'the uprooting', 'the meal', 'the fury'))]
print('%.1f s; his sounds %.2f a second (%d), all sounds %.2f' % (sec, len(his) / sec, len(his), len(S) / sec))
c = collections.Counter((s['who'], re.sub(r'_\d+\.\w+$', '', s['file'])) for s in S)
for (w, f), k in c.most_common(): print('| %s | %s | %d |' % (w, f, k))
subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-ss', '%.4f' % ((a - began) / 30), '-t', '%.4f' % sec, '-i', run + '/heard_MusicOut.wav', '-c:a', 'aac', '-b:a', '128k', out + '/fight_music.m4a'])
