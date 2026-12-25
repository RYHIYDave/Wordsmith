# HOW HIS TONGUE COMES OUT OF HIS JAWS (his maw held open, eye_feast_draw.gd `_eye_out`): how far the skin of it is from the skin of his jaws, joint by joint, lengths; under 0 it is in them.
# The owner, 25 December 2026: "sometimes the tongue is clipping through the mouth." Beside rig6.pkl: python tongue_way.py '<way as json, from where he stands>' [thick] [pose names]
import sys,json,pickle,numpy as np; from scipy.spatial import cKDTree; from rig6 import Pose; import shots6
D=pickle.load(open('rig6.pkl','rb')); L=44.; _S={}
def skin(n):
    if n not in _S:
        P=Pose(**shots6.SHOTS[n]['pose']); V=[];N=[]
        for i,b in enumerate(D['half']):
            v=P.go(i,b['v'])*L; t=b['t']; a,p,c=v[t[:,0]],v[t[:,1]],v[t[:,2]]; m=np.cross(p-a,c-a); m*=np.sign((a*np.cross(p,c)).sum()); m/=np.maximum(np.linalg.norm(m,axis=1,keepdims=True),1e-9); V.append((a+p+c)/3); N.append(m)
        T=P.teeth(D['teeth'])*L; g=lambda V:np.stack([V[:,0],V[:,2]-24,-V[:,1]],1); q=lambda N:np.stack([N[:,0],N[:,2],-N[:,1]],1); V=g(np.vstack(V)); N=q(np.vstack(N)); _S[n]=(V,N,cKDTree(V),cKDTree(g(T)))
    return _S[n]
def way(Q,thick=.8,n=33):
    """as the game lays it: eye_feast_draw.gd `_tongue`, Vector3.cubic_interpolate"""
    Q=np.array(Q,float); last=len(Q)-1; P=[];R=[]
    for i in range(n):
        g=i/(n-1)*last; k=min(last-1,int(g)); t=g-k; a,b,c,z=Q[max(0,k-1)],Q[k],Q[k+1],Q[min(last,k+2)]
        P.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-z)*t*t+(3*b-3*c+z-a)*t**3)); R.append((46+(25-46)*(i/(n-1))**.7)*thick)
    return np.array(P),np.array(R)
def clear(Q,names,thick=.8):
    P,R=way(Q,thick); out=[]; tee=[]
    for n in names:
        V,N,k,kt=skin(n); d,i=k.query(P,k=12); s=np.sign(((P[:,None]-V[i])*N[i]).sum(-1).mean(1)); out.append(d[:,0]*s-R); tee.append(kt.query(P)[0]-R)
    return P,R,np.min(out,0),np.min(tee,0)
if __name__=='__main__':
    Q=json.loads(sys.argv[1]); th=float(sys.argv[2]) if len(sys.argv)>2 else .8; names=sys.argv[3].split(',') if len(sys.argv)>3 else ['kj','kjl','kjr','kjo']; P,R,c,t=clear(Q,names,th)
    for i in range(33): print('%2d  %s  thick %4.1f  from his jaws %6.1f  from his teeth %6.1f'%(i,' '.join('%6.0f'%v for v in P[i]),R[i],c[i],t[i]))
