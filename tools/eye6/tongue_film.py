# IS HIS TONGUE CLEAR OF HIS JAWS, in every picture of a film (the owner, 25 December 2026: "sometimes the tongue is clipping through the mouth"): beside rig6.pkl:
# python tongue_film.py <tells> [first s] [last s]: joint by joint, from the very joints the game laid and the pose he was in: how far its skin is from the skin of his jaws and from his
# teeth, lengths; under 0 it is in them. Only what is over the water counts. One line for each stretch of pictures in which it is nearer than 6, and the nearest of all.
import sys,json,numpy as np, shots6
from tongue_way import skin
man=json.load(open('/home/user/Wordsmith/godot/assets/eye_feast/feast.json'))['groups']; A=float(sys.argv[2]) if len(sys.argv)>2 else 0; B=float(sys.argv[3]) if len(sys.argv)>3 else 99; name={}
for g in ('looms','gape','split','rise','shut','chew','spit','lash','maw'):
    for k,p in enumerate(man[g]['pics']): name.setdefault((g,)+tuple(int(v) for v in p[1:5]),shots6.GROUPS[g][1][k][0])
rows=[]
for s in open(sys.argv[1]):
    l=json.loads(s); him=l['pics'].get('him'); q=l['limbs'].get('tongue')
    if not him or not q or not A<=l['t']<=B: continue
    n=name.get((l['him_g'],)+tuple(int(v) for v in him['src']))
    if n is None: continue
    J=np.array(q['J']); a=np.array(him['place'],float); P=J[:,:3]-a; R=J[:,3]; up=J[:,1]>-20; V,N,k,kt=skin(n); d,i=k.query(P,k=12); s_=np.sign(((P[:,None]-V[i])*N[i]).sum(-1).mean(1)); c=np.where(up,d[:,0]*s_-R,99); t=np.where(up,kt.query(P)[0]-R,99); rows.append((l['t'],n,float(c.min()),int(c.argmin()),float(t.min()),int(t.argmin()),J[int(c.argmin()),:3].round().tolist()))
print(len(rows),'pictures'); m=min(rows,key=lambda r:r[2]); print('nearest to his jaws: %.1f at %.2f s (%s), joint %d at %s'%(m[2],m[0],m[1],m[3],m[6])); m=min(rows,key=lambda r:r[4]); print('nearest to his teeth: %.1f at %.2f s (%s), joint %d'%(m[4],m[0],m[1],m[5]))
for r in rows:
    if r[2]<6 or r[4]<-3: print('%.2f s  %-5s jaws %6.1f (joint %2d at %s)  teeth %6.1f (joint %2d)'%(r[0],r[1],r[2],r[3],r[6],r[4],r[5]))
