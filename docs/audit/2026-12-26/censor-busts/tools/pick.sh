#!/bin/bash
# pick.sh <outdir>: one line a seed
S=${S:-/tmp/censor}
for L in $S/$1/fight_*.log; do python3 - "$L" <<'P'
import re,sys
s=open(sys.argv[1],errors='replace').read(); g=lambda p,d='-':(re.search(p,s) or [0,d])[1]
print(sys.argv[1].split('_')[-1][:-4].rjust(3), 'T',g(r'CENSFIGHT ([\d.]+) s: HE IS DEAD','no').rjust(6),'off',g(r'he ([\d.]+) tiles off').rjust(5),'struck',g(r'struck (\d+) times').rjust(3),'worst',g(r'worst blow (\d+)'),'| plain',g(r'plain strokes (\d+)'),'great',g(r'great moves (\d+)'),'| broken',g(r'busts broken (\{[^}]*\})').replace('cens:',''),'| reached',g(r'REACHED (\{[^}]*\})').replace('cens:',''),'| gap',g(r'great blows ([\d.]+) s'),'stood',g(r'stood about ([\d.]+)'),'notboth',g(r'PICTURE: ([\d.]+) s'),'seen',g(r'feet, (\d+) of'), 'heads',g(r'"cens_heads": (\d+)'),'cross',g(r'"cens_cross": (\d+)'),'| WHERE',g(r'WHERE: (\d+)'),g(r'stood up ([\d.]+)'),g(r'stood up [\d.]+ and ([\d.]+)'),'stroke',(re.search(r'"stroke": (\d+)',s.replace('cens:','')) or [0,0])[1],'SCRIPT ERROR' if 'SCRIPT ERROR' in s else '')
P
done
