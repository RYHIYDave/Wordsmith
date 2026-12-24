# The sounds of a film of the Physician's fight, handed in: python3 tools/physician_fight_sounds.py <run dir> <film.mp4> <from s> <out dir>
#   writes <out dir>/sounds.json ({t, name, file, pitch, db, who}, t from the film's start) and fight_music.m4a (the music alone, the film's length), and
#   prints a table who | sound | how often and how many a second are his and his helpers'
import collections, json, re, subprocess, sys
run, film, off, out = sys.argv[1], sys.argv[2], float(sys.argv[3]), sys.argv[4]
log = open(run + '/log.txt', errors='replace').read()
start = int(re.search(r'PHFIGHT FROM (\d+)', log)[1]) / 30 + off
long = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', film]))
MINE = {'tap': 'his rap: a tap of the needle on the boards', 'rap': 'his rap: it comes down', 'club': 'the red arm: the blow, boards broken', 'fill': 'his needle: the glass fills', 'push': 'his needle: pushed into himself',
        'wrong': 'his needle: struck on the hand, it is the wrong one', 'lens': 'his lens: the light goes on', 'found': 'his lens: it has found the hero', 'dart': 'on all fours: he darts', 'nip': 'on all fours: the peck lands',
        'jar': 'his leeches: the jar opened', 'fling': 'his leeches: thrown', 'wheels': 'his bed: the wheels, before it comes', 'run': 'his bed: it runs', 'caught': 'his bed: the hero falls in', 'bump': 'his bed: it runs into the wall',
        'raise': 'the operation: the needle raised', 'cut': 'the operation: it comes down', 'off': 'the hero rolls off the bed', 'latch': 'a leech bites', 'tread': 'a leech trodden on', 'fed': 'a leech is home, he drinks it',
        'strap': "a patient's straps cut", 'wake': 'a patient rises', 'dark': 'the ward goes dark, the lamp swings', 'hiss': 'he is hurt', 'held': 'his end: they hold the needle', 'bedded': 'his end: he falls into his bed',
        'sheet': 'his end: the sheet over him', 'out': 'his end: the lamp goes out'}
HELP = {'latch', 'tread', 'fed', 'strap', 'wake'}
rows, mine, helpers = [], 0, 0
for q in json.load(open(run + '/sounds.raw.json'))['log']:
    t = q['at'] / 30 - start
    if t < 0 or t > long:
        continue
    k, by = q.get('mine'), ' '.join(q['by'])
    if k:
        who = MINE[k]
        helpers += k in HELP
        mine += k not in HELP and k != 'off'
    elif q['name'].startswith('physician_'):
        who = 'he speaks'
        mine += 1
    elif q['name'].startswith('amb_'):
        who = "the hall's air"
    elif 'hero.gd' in by:
        who = "the hero: " + ('his step' if q['name'].startswith('step_') else 'his blow' if '_land' in by or '_strike' in by or 'hit_' in by else q['name'].replace('_', ' '))
    elif 'monster' in by:
        who = 'a patient or a guard: ' + q['name'].replace('_', ' ')
        helpers += 1
    else:
        who = 'the game: ' + q['name'].replace('_', ' ')
    rows.append({'t': round(t, 2), 'name': q['name'], 'file': q['file'], 'pitch': round(q['pitch'], 2), 'db': round(q['db'], 1), 'who': who})
open(out + '/sounds.json', 'w').write('[\n' + ',\n'.join(json.dumps(r) for r in rows) + '\n]\n')
subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-ss', str(start), '-t', str(long), '-i', run + '/sounds.raw_MusicOut.wav', '-c:a', 'aac', '-b:a', '96k', out + '/fight_music.m4a'])
for (who, name), n in collections.Counter((r['who'], r['name']) for r in rows).most_common():
    print(f'{who} | {name} | {n}')
print(f'his {mine / long:.2f} a second, his helpers {helpers / long:.2f}, over {long:.0f} s')
