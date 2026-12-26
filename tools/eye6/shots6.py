# WHAT EACH PICTURE OF HIM IS: number 6's own numbers (eye_feast.ts), its groups, counts and rates
import numpy as np
SHOTS={}; TAU=2*np.pi; sm=lambda a,b,v:(lambda u:u*u*(3-2*u))(np.clip((v-a)/(b-a),0,1))
def front(o,ln=.06,x=0.):
    n=f'o{int(round(o*10)):03d}'+(f'_{int(round(ln*100))}' if ln!=.06 else '')+(f'x{int(round(x*100))}' if x else ''); k=float(sm(5,50,o)); SHOTS.setdefault(n,dict(pose=dict(open=o if o>9 else (o,o),face=40-8*k,p=(0,-140+12*k,-12+12*k),lean=(.02*(1-k)+x,.04+(ln-.04)*k),eye=(0,-1.6,4.2) if o>24 else None),split=o>12)); return n
def pose(n,o,ln,x=0.,hill=None):
    """a pose of its own: how far each half is open, how far he leans toward us (under 0: back) and across, how much he is a shut dome"""
    m=float(np.mean(o)); k=float(sm(5,50,m)); q=dict(open=o if np.iterable(o) else (o,o-4 if o>9 else o),face=40-8*k,p=(0,-140+12*k,-12+12*k),lean=(.02*(1-k)+x,ln),eye=(0,-1.6,4.2) if m>24 else None)
    if hill is not None: q['hill']=hill
    SHOTS[n]=dict(pose=q,split=m>12); return n
s8=lambda i,n=8,p=0: float(np.sin(i/n*TAU+p))
OPEN=[5,6,8,11,15,20,26,33,41,49,56,62,66,67,65,62,60,58]
if __name__=='__main__': print(len(SHOTS))
for o in OPEN: front(o)
F=lambda o,**k: front(o,**k)
GROUPS={}
GROUPS['rise']=(14,[(F(8),y,0) for y in (-440,-350,-262,-186,-122,-76,-30,0)])
GROUPS['shut']=(8,[(F(8),6*s8(i),.02*s8(i,8,1)) for i in range(8)])
# HE CHEWS (sequence 3): three crunches, one half after the other: ajar, wide, down on it, shut; from a mouth that stays a mouth
CHEW=[pose('c1l',(5,5),.05,-.045,1.),pose('c2l',(15,8),.03,-.055,1.),pose('c3l',(25,12),.01,-.070,.95),pose('c4l',(12,8),.07,-.055,1.),pose('c1r',(5,5),.05,.045,1.),pose('c2r',(8,15),.03,.055,1.),pose('c3r',(12,25),.01,.070,.95),pose('c4r',(8,12),.07,.055,1.)]
GROUPS['chew']=(15,[(n,0,0) for n in CHEW])
# HE SPITS: drawn back, what he swallowed comes up in him; straining, his jaws give; thrown forward and flat open; and back to how he stands open
BACK=[pose(f'g{i}',6+.5*i,l,0.,1.) for i,l in enumerate((-.02,-.10,-.18,-.25,-.30))]+[pose('g5',13,-.32,0.,.92),pose('g6',20,-.33,0.,.74),pose('g7',28,-.32,0.,.50)]
THROW=[pose('t0',40,-.17,0.,.24),pose('t1',52,.06,0.,.06),pose('t2',62,.27,0.,0.),pose('t3',68,.44,0.,0.),pose('t4',70,.53,0.,0.)]
AFTER=[pose('u0',68,.44,0.,0.),pose('u1',65,.31,0.,0.),pose('u2',62,.19,0.,0.),pose('u3',60,.11,0.,0.)]
for n in ('c2l','c3l','c4l','c2r','c3r','c4r','g5','g6','g7','t0'): SHOTS[n]['dark']=1          # (no curtain between his teeth: bake6.py `throat`)
GROUPS['spit']=(30,[(n,0,0) for n in BACK+THROW+AFTER])
# HIS EYE STRIKES ON ITS TONGUE (sequence 6): he gathers himself, his jaws draw together and rear back; and he is thrown wide open and forward after it, by THROW's own pictures (t1 on).
# It sticks in the stone, and he pulls: b0, b1 against how he hangs forward, AFTER's
LASH=[pose('w0',50,-.04,0.,.08),pose('w1',42,-.12,0.,.20),pose('w2',36,-.20,0.,.32),pose('w3',32,-.27,0.,.41),pose('b0',60,-.06,0.,0.),pose('b1',62,-.15,0.,0.)]
for n in ('w1','w2','w3'): SHOTS[n]['dark']=1
GROUPS['lash']=(30,[(n,0,0) for n in LASH])
# UP THROUGH THE FLOOR (sequences 4 and 5), round the piece he bites out of it: narrow at his foot, so that he stands in the hole he has made and nowhere in the stone (quick.py shows and
# measures it). A bud while he goes through (k0, k1); wide open; shut on it by steps; grinding; and held open by a wreck, straining, one half and then the other
def maw(n,o,ln=.03,x=0.,z=20,base=.36,grow=.62,slim=1.,hill=None):
    m=float(np.mean(o)); q=dict(open=o if np.iterable(o) else (o,o),face=44,p=(0,-34,z),lean=(x,ln),eye=None,base=base,grow=grow,slim=slim,floor=.95)
    if hill is not None: q['hill']=hill
    SHOTS[n]=dict(pose=q,split=True,dark=1); return n
MAW=[maw('k0',(7,6),z=0,base=.40,grow=.6,slim=.54),maw('k1',(12,11),z=6,base=.38,grow=.6,slim=.76),maw('k34',(34,32)),maw('k24',(24,22),z=17),maw('k15',(15,14),z=10,base=.38,grow=.6),maw('k7',(7,7),z=0,base=.42,grow=.56),maw('k9l',(10,6),x=-.055,z=0,base=.42,grow=.56),maw('k9r',(6,10),x=.055,z=0,base=.42,grow=.56),
     maw('kj',(27,25)),maw('kjl',(27,20),x=-.030,ln=.05,z=18),maw('kjr',(21,26),x=.030,ln=.01,z=18),maw('kjo',(30,28),ln=.0,z=20)]
GROUPS['maw']=(12,[(n,0,0) for n in MAW])
GROUPS['split']=(15,[(F(o),0,0) for o in (8,11,20,33,49,66,66,62)])
GROUPS['gape']=(8,[(F([58,60,58,56][i%4]),5*s8(i,8,1),.010*s8(i,8,2)) for i in range(8)])
# he comes up SHUT, slowly, then faster; stands; clenches; and TEARS (`COME` pictures till the first of it; thirty a second)
COME=54; TEAR=[6,8,11,15,20,26,33,41,49,56,62,66,67,65,62,60,58,58]
GROUPS['looms']=(30,[(F(8 if i<COME-9 else (6 if i%3 else 5)),-440*(1-float(sm(0,COME-14,i))**.9),.02*np.sin(i*.25)*(1-i/COME)) for i in range(COME)]+[(F(o),0,0) for o in TEAR])
# BOTH HIS ARMS RAKE THE STONE INTO HIS MOUTH (sequence 8): he comes up behind one of its two ends, turned to it, his mouth open over it: `rakel` behind the left end, `raker` behind the right one.
# The half nearer to us stands lower, so that one looks into him. 0 shut; 1 to 4 he tears; 5 6 7 open, he strains as his arms pull; 8 he leans to what comes; 9 10 11 to; 12 13 he grinds;
# 14 15 16 held open by what came with it
def rake(k,near,far,ln,x=0.,hill=None,left=True):
    n=('rl' if left else 'rr')+str(k); e=1 if left else -1; m=(near+far)/2; h=float(sm(5,50,m)); q=dict(open=(near,far) if left else (far,near),face=40-8*h,p=(0,-140+12*h,-12+12*h),lean=(e*(.02+x),ln),yaw=.62*e,eye=(.9*e,-1.4,3.6) if m>24 else None)
    if hill is not None: q['hill']=hill
    SHOTS[n]=dict(pose=q,split=m>12,dark=1); return n
RAKE=[(8,8,.04),(13,15,.04),(22,27,.05),(31,39,.08),(37,48,.14),(34,44,.10),(32,42,.15,.02),(35,45,.05,-.02),(38,50,.22,.05),(24,30,.21,.05,.45),(9,10,.17,.04,.95),(6,6,.09,.02,1.),(10,6,.07,-.02,1.),(6,10,.10,.04,1.),(27,31,.10),(28,25,.13,.03),(22,30,.06,-.03)]
for _g,_l in (('rakel',True),('raker',False)): GROUPS[_g]=(15,[(rake(i,*q,left=_l),0,0) for i,q in enumerate(RAKE)])
# HE SWALLOWS THE HERO, and the last of the stone with him (sequence 9): his two halves come up out of the water on both sides of it, his root deep under it, and close over it; what of him is on our
# side of it is drawn over it (`part`). 0 to 7 shutting by steps, 8 all but shut, 9 to, 10 clenched, 11 grinding
def gulp(k,o,face,py,slim,hill=0.,ln=.05):
    n=f'sw{k}'; SHOTS[n]=dict(pose=dict(open=(float(o),float(max(5,o-2) if o>9 else o)),face=face,p=(0,py,-6),lean=(.001,ln),slim=slim,hill=hill,eye=(0,3.0,4.6) if o>12 else None,floor=.05),split=True,part=-.3,dark=1); return n
GROUPS['swallow']=(12,[(gulp(i,*q),0,0) for i,q in enumerate([(64,34,-150,1.05),(56,34,-190,1.05),(48,34,-215,1.05),(41,34,-230,1.06),(35,36,-235,1.08),(28,38,-232,1.10,.05),(22,39,-216,1.11,.2),(17,40,-200,1.12,.4),(12,40,-172,1.11,.75),(7,40,-146,1.10,.97),(5,40,-140,1.10,1.,.03),(6,40,-142,1.10,1.,.07)])])
# HIS END (sequence 11): dead, his halves sag away from each other and he runs down like wax; what is left goes under (the game pulls him down in strands besides: eye_painted.gdshader `melts`)
MELT=[]
for _i,(_o,_m,_l) in enumerate([(60,.03,.06),(62,.08,.055),(64,.14,.05),(66,.20,.04),(68,.27,.03),(70,.34,.02),(72,.42,.01),(74,.50,.0)]):
    _n=f'm{2*_i:02d}'; pose(_n,(_o,_o-4),_l,0.,0.); SHOTS[_n]['pose']['melt']=_m; SHOTS[_n]['melts']=1; MELT.append(_n)
GROUPS['melt']=(8,[(n,0,0) for n in MELT])
# WHAT THE RAKE BROUGHT, BETWEEN HIS TEETH (jam6.py): only what of the wreck is seen, and its shade on him; behind either end, for each of 14 15 16, a wagon, a ram, a mast
HELD=[]
for _s in ('rl','rr'):
    for _k in (14,15,16):
        for _w in ('wagon','ram','mast'): _n=f'h{_s}{_k}{_w}'; SHOTS[_n]=dict(pose=SHOTS[f'{_s}{_k}']['pose'],held=f'{_s}{_k}'); HELD.append(_n)
GROUPS['held']=(0,[(n,0,0) for n in HELD])
