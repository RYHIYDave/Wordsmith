# The table the Gladiator's seat is built from, out of the bake itself; and how many dots blink while he stands.   python3 tools/heroes6_gladiator_table.py
import json, os
from PIL import Image
D='godot/assets/heroes/'; J=json.load(open(D+'gladiator_anew.json')); SH=[Image.open(D+s) for s in J['sheets']]; k=J['keys'][0]; at={}
for i in range(0,len(k['at']),4): v,l,f,x=k['at'][i:i+4]; at[v,l,f]=J['frames'][x]
for n in ('stand','stand_bare','hold_on'):
    L=J['lists'][n]; w=t=0
    for v in range(8):
        P=[]
        for f in range(L['n']):
            s,x,y,a,b,p=at[v,L['at'],f]; q=J['parts'][p]; im=Image.new('L',(208,184)); im.paste(SH[s].crop((x,y,x+a,y+b)),(int(104-q['ax']*2),int(134-q['ay']*2))); P.append(im.tobytes())
        for f in range(L['n']):
            A,B,C=P[f-1],P[f],P[(f+1)%L['n']]; t+=sum(c>0 for c in B); w+=sum(1 for a,b,c in zip(A,B,C) if a==c and b!=a and b and a)
    print(f'BLINK {n}: {100*w/t:.2f}% of his dots change for one picture only')
steps=J['worn']['steps']
R=['# The Gladiator, baked: what the seat builds from','','`godot/assets/heroes/gladiator_anew.json`, its sheets, `gladiator_anew-inks.png` (256 by 1, its edge half seen through) and `gladiator_anew-things.png`. Read by `heroes/six_art.gd` as it stands.','','| list | pictures | a second | seconds | blow lands (s, picture) | goes round | what strikes |','|---|---|---|---|---|---|---|']
for n,L in J['lists'].items():
    h='' if L['hit'] is None else f"{L['hit']} ({round(L['hit']*L['fps'])})"
    R.append(f"| {n} | {L['n']} | {L['fps']} | {L['secs']:.2f} | {h} | {'yes' if L['loop'] is not None else ''} | {'the shield' if n=='big_end' else L.get('strikes','the sword') if h or 'big' in n else ''} |")
R+=['','Pictures count from 0. The last picture of a list is one before the first of what follows it: tap1 to tap2 to tap3 to stand, hold to hold_on to hold_end to stand, big_in to big_1, big_go to stand_bare, big_end to stand.',
'THE HOLD lands twice: the shield throws them up at 0.233 (7), the blade goes through them at 0.567 (17). `big_go` lets the shield go at 0.233 (7); from picture 8 it is no longer in his hand. `big_end` catches it at 0.133 (4).',
f"`run` takes him {J['lists']['run']['stride']} tiles a round, `town_walk` {J['lists']['town_walk']['stride']} (`stride`). `big_1` to `big_3`: a round in 0.533, 0.533 and 0.267 s; let him end the round he is in before the next begins.",'',
'`names` beside `keys`: every list by its name and its number in the key\'s `lens` (`roll` 14, `big_in` 15, `big_1` 16, `big_2` 17, `big_3` 18, `big_go` 19, `big_end` 20). `big_on` and `big_walk` are not drawn: he turns where he stands.','',
'## In every list, by side and by picture, GAME pixels from his foot (two dots each)','',
'- `tip`: the point of what strikes (of `tap2` and of `big_in` to `big_go` the edge of the shield, else of the sword); in town his hand. `root`: its other end. `crest`: the top of the crest.',
'- `sweep` (tap1, tap2, tap3, hold, big_go): `{from, step, at}`: from that second on, every 1/240 s, by side: `[root x, root y, tip x, tip y]`. The sheet the blade itself sweeps lies between these lines. No sweep is painted into the pictures.','',
'## What changes its colour: places in the list, no pictures','',
f'- `worn.inks[0 to {steps}]`: number `floor(kit.worn().k * {steps})`: put these colours at these places. At {steps} also the tongues of `things.flame`, their foot on `crest`.',
'- `looks`: '+'; '.join(f"`{a}` ({b['what']})" for a,b in J['looks'].items())+'. The same way. The four have one shape and four sets of colours.','',
'## Beside what the loader knows today','',
'- `tap1_home`, `tap2_home`: home from the first and the second blow when no other follows; without them he jumps to his stance.',
'- `run_bare`, `stand_bare`: while `kit.discs` is not empty. The taps, the hold and the roll show the shield even while it flies.',
'- `stand2` (the sword thrown up to the crowd) and `stand3` (the flat of the blade on the rim) now and then; `card` is `stand` twice and `stand2`.',
'- `things`: `disc` (12 pictures of one turn), `flame` (6), `weapons` (the four, 48 by 48), `figure` (for the bag).','',
'To make it again: `tools/heroes6_gladiator_bake.sh`, then `python3 tools/heroes6_gladiator_baked.py <out.png>` and this table: `python3 tools/heroes6_gladiator_table.py`.']
open('docs/audit/2026-12-24/heroes6/gladiator/BAKED.md','w').write('\n'.join(R)+'\n'); print('\n'.join(R[4:34]))
