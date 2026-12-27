#!/usr/bin/env python3
"""WHAT THE FILM OF THE UNFINISHED'S FIGHT SOUNDS LIKE, WRITTEN DOWN: python3 tools/unfinished_fight_sounds.py <run's folder> <first picture> <seconds> <out folder>
<run>: heard.json, heard.json.his and heard_MusicOut.wav of check_unfinished_fight.gd (--what=film --soundlog=<run>/heard.json). Writes sounds.json
{t, name, file, pitch, db, who}: every sound heard, and every moment of his, with its name, whether or not it has a sound yet ("file": ""); and fight_music.m4a."""
import collections, json, re, subprocess, sys
run, first, sec, out = sys.argv[1], int(sys.argv[2]), float(sys.argv[3]), sys.argv[4]
q = json.load(open(run + '/heard.json')); his = json.load(open(run + '/heard.json.his'))
WHAT = {'wake': 'his eyes open in the wall', 'crack': 'the wall cracks round him', 'burst': 'he bursts out of the wall', 'land': 'his fist comes down before the hole', 'roar': 'he roars', 'step': 'his step', 'back_up': 'the backhand drawn back', 'back': 'the backhand goes',
        'plough': 'his knuckles through the paving', 'dig': 'his fingers go under the paving', 'rip': 'the block torn out', 'throw': 'the block thrown', 'block': 'the block comes down', 'hands_up': 'both hands go up', 'hands': 'both hands come down', 'rocks': 'the lines of rock come',
        'rock': 'a rock breaks', 'set': 'his shoulder to the block', 'shove': 'he pushes it', 'crash': 'into the cliff', 'dazed': 'he sits there', 'breaks': 'rock breaks off him', 'heave': 'the slab tips up', 'slab': 'it falls back', 'caught': 'his hands are under it',
        'free': 'he pulls his hand free', 'knee': 'his knee goes up', 'stomp': 'he stamps', 'hop': 'a block comes down again', 'skim_up': 'he takes the flat stone up', 'skim': 'he throws it flat', 'touch': 'it touches the floor', 'hand': 'the straight hand goes in', 'stuck': 'it sticks',
        'take': 'he bends for the shelter', 'lift': 'he lifts it', 'set_down': 'he sets it down', 'struck': 'he is struck: stone rings', 'pain': 'he cries out', 'turns': 'his end: he turns away', 'climb': 'his end: he climbs into his hole', 'goes': 'his end: he stands in his hole', 'eyes_out': 'his end: his eyes go out', 'end': 'his end: the last blow'}
S, mine = [], collections.defaultdict(list)
for f, name, file in his:
    t = (f - first) / 30
    if 0 <= t < sec: mine[f].append([name, file, False]); 
for e in q['log']:
    t = (e['at'] - first) / 30
    if not 0 <= t < sec: continue
    by, n, who = ' '.join(e['by']), e['name'], None
    if 'unfinished_fight' in by:
        c = [m for f in (e['at'], e['at'] - 1, e['at'] + 1) for m in mine.get(f, []) if m[1] and not m[2] and (m[1] == e['name'] or e['file'].startswith(m[1]))]
        if c: c[0][2] = True; n = 'unfinished_' + c[0][0]; who = 'he: ' + WHAT[c[0][0]]
        else: who = 'he (%s)' % e['name']
    elif 'step' in e['name']: who = "the hero's steps"
    elif e['name'] == 'hurt' or re.match(r'(warrior|mage|ranger)_', e['name']): who = "the hero's voice"
    elif re.search(r'hero\.gd|hit_monster|monsters?\.gd:|loot|fx', by): who = 'the hero, his blows and what they do'
    else: who = 'the place'
    S.append({'t': round(t, 2), 'name': n, 'file': e['file'], 'pitch': e.get('pitch', 1.0), 'db': round(e['db'], 1), 'who': who})
for f, L in mine.items():
    for name, file, done in L:
        if not done: S.append({'t': round((f - first) / 30, 2), 'name': 'unfinished_' + name, 'file': '', 'pitch': 1.0, 'db': 0.0, 'who': 'he: ' + WHAT[name] + (' (its stand-in was not heard)' if file else ' (no sound yet)')})
S.sort(key=lambda s: s['t']); json.dump(S, open(out + '/sounds.json', 'w'), ensure_ascii=False, indent=0)
h = [s for s in S if s['who'].startswith('he')and not s['who'].startswith('the')]
print('%.1f s; %d sounds; moments of his %d, of them with a sound %d' % (sec, sum(bool(s['file']) for s in S), len(h), sum(bool(s['file']) for s in h)))
subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-ss', '%.4f' % (first / 30), '-t', '%.4f' % sec, '-i', run + '/heard_MusicOut.wav', '-c:a', 'aac', '-b:a', '128k', out + '/fight_music.m4a'])
