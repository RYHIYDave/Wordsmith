# WHERE EACH OF HIS HALVES touches the water, by how far he is open (for the rings round them): python feet.py, beside rig6.pkl
import numpy as np,pickle,shots6
from rig6 import Pose
D=pickle.load(open('rig6.pkl','rb'))
for n in ['o050','o110','o200','o260','o330','o410','o490','o580','o620','o670']:
    P=Pose(**shots6.SHOTS[n]['pose']); r=[]
    for i in (0,1):
        v=P.go(i,D['half'][i]['v'])*44; m=np.abs(v[:,2])<4; w=v[m]; r.append((round(w[:,0].min()),round(w[:,0].max()),round(-w[:,1].max()),round(-w[:,1].min())))
    print(n,'left x %d..%d z %d..%d'%r[0],'| right x %d..%d z %d..%d'%r[1])
