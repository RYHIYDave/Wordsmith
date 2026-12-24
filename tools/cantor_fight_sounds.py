# THE SOUNDS OF HIS FILM, WRITTEN DOWN (after tools/cantor_fight_film.py; from check_cantor_fight.gd --what=film's sounds.json, and its music by itself):
#   python3 tools/cantor_fight_sounds.py <dir> <from seconds> <to seconds> <out.json> <out_music.m4a>
import collections, glob, json, os, re, subprocess, sys
D, a, z, OUT, MUS = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), sys.argv[4], sys.argv[5]
base = int(re.search(r'CANTORFILM END \d+, from (\d+)', open(f'{D}/log.txt', errors='replace').read()).group(1)); first = min(int(os.path.basename(f)[:5]) for f in glob.glob(f'{D}/frames/*.jpg'))
off = (first + int(a * 30) - base) / 30
HIS = {'bell_ring': 'his toll: the bell lands', 'bell_muffled': 'his toll: the echo out of the ground', 'singing_stones': 'the song: the ridges run', 'gust': 'the shout: he breathes in', 'crier_shout': 'the shout', 'ledge_crumble': 'the shout: the wall gives', 'choir_copy': 'a singer: his note rolls out', 'choir_silent': 'a singer struck down: his voice goes', 'eyrie_wind': 'the chord: he draws the air in', 'choir_rise': 'the choir climbs up', 'boss_roar': 'his death', 'cult_hurt': 'a singer struck', 'cult_death': 'a singer falls', 'monster_die': 'a fall (a singer, or he)'}
HIS |= {'cantor_bell': 'his toll: the bell lands', 'cantor_echo': 'his toll: the echo swells and throws the sand', 'cantor_song': 'the song: the ridges run', 'cantor_bursts': 'the song: the bare ground bursts', 'cantor_breath': 'the shout: he breathes in', 'cantor_shout': 'the shout', 'cantor_shout_back': 'the shout comes back', 'cantor_fall': 'his own voice in his face', 'cantor_singer': 'a singer: his note rolls out', 'cantor_end': 'his death: his last note, and his pipes come down'} | {f'cantor_chord_{i}': f'the chord: voice {i}' for i in (1, 2, 3, 4)}
HERO = {'whirl': 'the hero: his whirl', 'hit': 'the hero: his blade lands', 'crit': 'the hero: a critical blow', 'swing': 'the hero: his strike', 'dodge': 'the hero: his lunge', 'lunge': 'the hero: his lunge', 'slam': 'the hero: his lunge lands', 'hurt': 'the hero is hurt', 'step_stone': 'steps'}
out = []
for e in json.load(open(f'{D}/sounds.json'))['log']:
    t = round(e['at'] - off, 2)
    if t < 0 or t > z - a: continue
    n, by = e['name'], ' '.join(e['by'])
    w = 'his words' if 'call_line' in by else 'the hero' if 'say' in by else HIS.get(n) or HERO.get(n) or 'the game: ' + n
    if n == 'explode': w = 'the chord' if e['act'] == 'cantor:chord' else 'the song: the bare ground bursts'
    if n == 'slam' and 'heard' in by: w = 'his own voice in his face'
    out.append({'t': t, 'name': n, 'file': e['file'], 'db': round(e['db'], 1), 'who': w, 'pitch': e.get('pitch', 1.0)})
open(OUT, 'w').write('[\n' + ',\n'.join(json.dumps(q) for q in out) + '\n]\n')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(max(0, off)), '-t', str(z - a), '-i', f'{D}/sounds_MusicOut.wav', '-c:a', 'aac', '-b:a', '128k', MUS], check=True)
his = [q for q in out if not q['who'].startswith(('the hero', 'steps', 'the game', 'a singer'))]; sg = [q for q in out if q['who'].startswith('a singer')]
print(f"{len(out)} sounds in {z - a:.1f} s; his {len(his) / (z - a):.2f} a second, his singers' {len(sg) / (z - a):.2f}")
for k, v in collections.Counter((q['who'], q['name']) for q in out).most_common(): print(v, *k, sep=' | ')
