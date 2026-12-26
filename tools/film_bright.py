# WHO CARRIES WHAT LIES OVER 3,000 HZ (film_six_of_today.gd writes sounds_<hero>.json): python3 tools/film_bright.py <dir>: each file by its own spectrum and how loud and how often it was played; without the filter of sfx.gd DULL
import json,glob,sys,subprocess,numpy as np
A=__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'../godot/assets/sound/')
C={}
def spec(f):
    if f not in C:
        p=subprocess.run(['ffmpeg','-v','error','-i',A+f,'-ac','1','-ar','44100','-f','s16le','-'],capture_output=True).stdout
        x=np.frombuffer(p,np.int16).astype(float)/32768
        P=np.abs(np.fft.rfft(x))**2/max(1,len(x)) if len(x) else np.zeros(2); fr=np.fft.rfftfreq(len(x),1/44100) if len(x) else np.zeros(2)
        C[f]=(P[fr>3000].sum(),P.sum(),(P*fr).sum()/max(P.sum(),1e-9))
    return C[f]
tot={}
for j in sorted(glob.glob(sys.argv[1]+'/sounds_*.json')):
    q={}
    for e in json.load(open(j)):
        hi,al,c=spec(e['file']); g=10**(e['db']/10); r=q.setdefault(e['file'],[0,0,0,c]); r[0]+=1; r[1]+=hi*g; r[2]+=al*g
    H=sum(r[1] for r in q.values()); E=sum(r[2] for r in q.values())
    print(j.split('sounds_')[1][:-5],'over 3 kHz %.0f%% |'%(100*H/E),'; '.join(f"{f} x{r[0]} {100*r[1]/H:.0f}% ({r[3]:.0f} Hz)" for f,r in sorted(q.items(),key=lambda k:-k[1][1])[:6]))
    for f,r in q.items():
        t=tot.setdefault(f,[0,0]); t[0]+=r[0]; t[1]+=r[1]/H
print('ALL', sorted(((f,t[0],round(t[1],2)) for f,t in tot.items()),key=lambda k:-k[2])[:12])
