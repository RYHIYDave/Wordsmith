#!/usr/bin/env python3
"""WHAT WEIGHS WHAT IN THE APP, by kind: tools/what_weighs.py <a .pck> [<out.json>, every file: its bytes as Google packs them, its kind]. The sums of tools/how_big.py, sorted into today's and the new."""
import sys,re,collections,json,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import how_big as hb
from multiprocessing import Pool
BOSS=r'warden|headsman|chained|stoker|amalgam|flesh\w*|breachfm|unfinished\d?|queen|cantor|stag|warchief\d?|chief|mistwolf|wolf_|colossus|eye|crier|ratking|scraper|quill|pair|physician|censor|princess|prince|gqueen|gking|king_|moth|wsboss|ws_|turnkey|palimpsest|reflection'
NEWB=re.compile(r'(monsters|fx|arrivals|act\d|gqueen_fight|gqueen_things)/?.*('+BOSS+r')[a-z]*[_~-]?.*(anew|fight|jungle|limbs)|amalgam_giant|eye_feast|ratking_pile|colossus_anew|chief_jungle|flesh(anew|fight|heart|hall|rib|end|chest)|unfinished_fight|ws_look|cantor_(sand|plates|voice|gorge)|gqueen_fight|crier_hush')
def cat(n):
    a=n.replace('assets/ink/','assets/')
    b=os.path.basename(a); d=a.replace('assets/','').split('/')[0]
    if n.endswith(('.gdc','.gd','.remap')) or n.startswith('scripts'): return 'the code'
    if '.ctex' in n or '.oggvorbisstr' in n or '.mp3str' in n:
        src=SRC.get(n); 
        if src: a=src.replace('res://',''); b=os.path.basename(a); d=a.replace('assets/','').split('/')[0]
    if d in('music',): return 'music'
    if d=='voices' or d=='heroes_voices': return 'voices'
    if d in('sound','sounds'): return 'sounds'
    p=a.replace('assets/','')
    if d in('monsters','arrivals','act1','act2','act3','fx','foreman','amalgam_giant','colossus','eye_giant','eye_feast','eye_entrance','ratking_pile','gqueen_fight','ws_entrance','ws_entrance_anew','golem_right','breach') or 'gqueen' in d:
        if re.search(BOSS,p) or d in('foreman','amalgam_giant','colossus','eye_giant','eye_feast','eye_entrance','ratking_pile','ws_entrance','ws_entrance_anew'):
            if NEWB.search(p) or d in('eye_giant','ws_entrance_anew'):
                if re.search(r'flesh_fight|fleshmancer_fight|scraper_anew|quill_anew|pair_entrance_anew|censor_anew|mistwolf_anew|cantor_fight|cantor_singer|turnkey_anew|cantor_|flesh',p): return 'new bosses that wait'
                return 'new bosses, finished'
            return "today's bosses"
        if d=='fx': return 'attacks, words and effects'
        return "today's monsters"
    if d in('city_small','city_two','palace_small','palace_guards','cult','dead','small','small_trolls','mountain2','dancers_small','dunefolk','canyonfolk','order'): return 'new monsters'
    if d in('heroes_anew','brawler_anew') or (d=='heroes' and re.search(r'anew|moves|demon|necro|assassin|cannon|gladiator|cleric|spellslinger|salvo|dragons|roller',b)): return 'new heroes and new paint'
    if d in('heroes','companions'): return "today's heroes"
    if d.endswith('_anew') or d in('troll_city','trollcity','portal') or d=='altar_room': return 'new floors and towns' if d not in('faces_anew','title_anew') else 'menus, items, faces, title'
    if d in('looks',) or re.match(r'(floor|town|camp|rim|crypt|vault|practice|cave|final)',d): return "today's floors and towns"
    if d in('loot','items','words','faces','splash','app_icon','ui','fonts','cards','title','faces_anew','title_anew','slate'): return 'menus, items, faces, title'
    return 'the rest'
SRC={}
def main(p,dump=None):
    F=hb.files(p)
    f=open(p,'rb'); 
    for n,o,s in F:
        if n.endswith('.import') or n.endswith('.remap'):
            f.seek(o); t=f.read(s).decode('utf8','ignore'); m=re.search(r'path(?:\.\w+)?="res://([^"]+)"',t)
            if m: SRC[m[1]]=n.rsplit('.',1)[0]
    # (exported without .import: by name)
    still=('.ink','.zst','.webp','.ogg','.oggvorbisstr','.mp3','.mp3str','.solid','.gz','.ogv')
    ask=[(p,o,s) for n,o,s in F if not n.endswith(still)]
    with Pool() as pool: got=iter(pool.map(hb.deflated,ask,chunksize=32))
    A={n:(s if n.endswith(still) else next(got)) for n,o,s in F}
    miss=[n for n in A if n.startswith('.godot/imported') and n not in SRC]
    C=collections.Counter()
    out={}
    for n,v in A.items():
        c=cat(n); C[c]+=v/1e6; out[SRC.get(n,n)]=(v,c)
    print('%d files, %.1f MB; no source known: %d'%(len(A),sum(A.values())/1e6,len(miss)))
    for c,v in C.most_common(): print('%8.1f  %s'%(v,c))
    if dump: json.dump(out,open(dump,'w'))
if __name__=='__main__': main(*sys.argv[1:])
