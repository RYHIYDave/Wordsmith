"""B, THE RAVEN QUEEN: her plumes and her beak of steel, her cloak, a raven's two wings folded about her, and both torn open as she strikes."""
from brush import *
# How much of the light a feather has (0 to 3): its dark half, the half toward the light, its edge; and one long unbroken gleam, for the few that lie outermost. Neighbours have the same light: so her cloak has
# one great pale plane, a middle and a deep dark, and no gleam breaks into dashes.
LIT = {0: ('k', 'k', 'I', None), 1: ('k', 'H', 'I', None), 2: ('H', 'M', 'N', None), 3: ('M', 'N', 'N', 'G'), -1: ('h', 'k', 'I', None), -2: ('h', 'k', 'J', None)} # (below nothing: the far wing, in shade)
def dome(c, r):
    """the light on small feathers that lie on a round form (its middle, how broad and high): by where they lie on it"""
    def of(x, y): v = (c[0] - x) / r[0] * .66 + (c[1] - y) / r[1] * .75; return 3 if v > .62 else 2 if v > .12 else 1 if v > -.5 else 0
    return of
def leaf(a,b,w,bend=0,lit=1):
    """a feather from a to b, half as broad as w, bent aside; its upper left edge gleams"""
    dark,mid,edge,_=LIT[lit]; n=14; pts=[]; ax,ay=a; bx,by=b; dx,dy=bx-ax,by-ay; L=math.hypot(dx,dy); ux,uy=dx/L,dy/L; nx,ny=uy,-ux
    if nx*-.75+ny*-.65<0: nx,ny=-nx,-ny     # toward the light
    prof=lambda t: w*(0.55+0.45*math.sin(min(1,t*1.5)*math.pi/2))*(1 if t<.55 else 1-((t-.55)/.45)**1.6)
    mid_=[(ax+dx*t+nx*bend*math.sin(t*math.pi/2)*0-0+(-uy)*bend*t*t, ay+dy*t+ux*bend*t*t) for t in [i/n for i in range(n+1)]]
    up=[(m[0]+nx*prof(i/n),m[1]+ny*prof(i/n)) for i,m in enumerate(mid_)]; dn=[(m[0]-nx*prof(i/n),m[1]-ny*prof(i/n)) for i,m in enumerate(mid_)]
    inn=[(m[0]+nx*(prof(i/n)-1.05),m[1]+ny*(prof(i/n)-1.05)) for i,m in enumerate(mid_)]
    S.append((dark,up+dn[::-1])); S.append((mid,up+mid_[::-1])); S.append((edge,up[2:]+inn[2:][::-1]))
def beak():
    """a raven's skull of steel over her brow, turned as her head is: its ridge runs from her crown down to the picture's left and hooks over the far brow; one socket, on the near side"""
    P=lambda l,*q: S.append((l,list(q)))
    P('V',(128,101),(126,98),(122,96.6),(118,97.4),(114,100.4),(111.4,104.6),(110.2,110),(110.8,116.4),(112.4,112.8),(114.6,110),(117.4,108),(121,107),(127,107))
    P('U',(128,101),(126,98),(122,96.6),(118,97.4),(114,100.4),(111.4,104.6),(110.2,110),(110.6,114.4),(112,110.4),(114.4,107),(117.4,105.4),(121,104.8),(127.4,104.4))
    P('T',(125,97.4),(122,96.6),(118,97.4),(114,100.4),(111.4,104.6),(110.2,110),(110.4,112.4),(111.6,108),(113.6,104.4),(116.6,101.6),(120,99.8),(124,99))
    P('S',(119.4,97),(117,98),(114,100.4),(111.9,103.8),(113.2,103.2),(115,101),(117.4,99.4),(120,98.6))
    S.append(('rows',(121,100),['.hhh','hhhh','.hh.'])); S.append(('rows',(114,104),['..V','VV.']))
def head():
    # the head itself, black, long to the back
    S.append(('h',[(114.6,110),(115.4,103),(119,99.4),(126,98),(133,100.6),(137,106),(135,114),(129,119),(126,112),(120,108)]))
    # all of them swept back, up and behind her, the longest from the middle of her brow
    leaf((118,106),(113.6,98.4),1.9,-1); leaf((118.4,105.4),(119.4,92.4),2.1,-2.6,2)
    leaf((131,114),(143,115),2.1,-1.6); leaf((129,112.4),(146,108.6),2.4,-2.6); leaf((127,110.6),(146,102.4),2.5,-3,2)
    leaf((125,109),(142.4,96),2.6,-3.4); leaf((123,107.6),(136.6,91),2.6,-3.4,2); leaf((121,106.4),(129.4,89.4),2.6,-3); leaf((119.6,105.6),(124.4,91.6),2.4,-2.4,2)
    # the feathers' own shade over her brow, and the beak of steel between her eyes
    S.append(('h',[(115.4,110),(115.6,106),(119,104),(124,106),(128.6,111.6),(126.4,111),(125,110),(116.6,110)]))
    beak()
def scale(x,y,w,l,lean=0,lit=1):
    """one broad feather lying on the others: dark under the row above it, paler toward its end"""
    dark,mid,rim,_=LIT[lit]
    prof=lambda t: w*min(1,.3+t*2.6)*(1 if t<.5 else math.sqrt(max(0,1-((t-.5)/.5)**2))*.45+.55*(1-(t-.5)/.5))
    P=lambda k,t: (x+lean*t+k*prof(t), y+l*t)
    ts=[i/16 for i in range(17)]
    S.append(('h',[P(-1.12,t) for t in ts]+[P(1.12,t) for t in ts[::-1]]))
    S.append((dark,[P(-1,t) for t in ts[4:]]+[P(.95,t) for t in ts[4:][::-1]]))
    S.append((mid,[P(-1,t) for t in ts[7:]]+[P(.1,t) for t in ts[7:][::-1]]))
    low=ts[8:]
    S.append((rim,[P(-1,t) for t in low]+[P(-.05,1)]+[(P(-1,t)[0]+1.15,P(-1,t)[1]-.2) for t in low[::-1]]))
def throat():
    S.append(('h',[(112.6,121),(117,119),(124,121.6),(129,119.6),(127,129),(123,134),(119,138),(115,130)]))
    for x,y,w,l,n in [(119.4,127.6,3.2,12,0),(116,123,3.1,10,.2),(122.8,123.4,3.2,10.4,-.4),(119.4,119.6,3.2,9,0)]: scale(x,y,w,l,n,1)
def mantle_front():
    of=dome((134,127),(11,9))
    # the near shoulder: from the lowest row up, each lying on the next
    S.append(('h',[(124,121),(130,120),(136,123.4),(142.6,130),(146,138.6),(141,139),(136,141),(131,146),(126,146),(123,132)]))
    for x,y,w,l,n,t in [(127,135,3.6,14,0,0),(133,134.6,3.5,11,1,0),
                      (143.4,130.6,3.4,11,3.6,0),(137.6,129,3.7,12,2.2,1),(130.8,128.4,3.7,13,1,1),(125,127,3.3,12,0,0),
                      (139.6,125.4,3.2,10,4,0),(134.2,122.8,3.5,11,2.6,1),(128.2,121.4,3.5,11,1,1),
                      (133.6,119.8,2.9,8.4,2.6,1),(129,118.6,2.8,7.6,1.4,0)]: scale(x,y,w,l,n,of(x,y))
    # the far one, under the lifted arm
    of=dome((113,128),(9,8))
    S.append(('h',[(116,119.6),(110,121),(104.6,125),(103.6,130),(108,133),(114,135),(117,128)]))
    for x,y,w,l,n,t in [(112,126.6,3.4,12,-1.6,0),(106.6,124,3.2,10.6,-3.4,1),(111.4,119.8,3.3,10.4,-2,1)]: scale(x,y,w,l,n,of(x,y))
def head_side(dx=0,dy=0):
    m=lambda L:[(px+dx,py+dy) for px,py in L]
    def lf(a,b,w,bend,lit=1): leaf((a[0]+dx,a[1]+dy),(b[0]+dx,b[1]+dy),w,bend,lit)
    S.append(('h',m([(117.4,104.4),(118.6,100.6),(124,98),(131,98.4),(136,101),(138.6,107),(137,113.6),(131,118),(125.4,117),(124.6,110),(121,105)])))
    lf((128,115),(139.6,118.4),2.0,-1.4); lf((128.6,113),(144,113.4),2.2,-2.2); lf((128.4,110),(146.4,106.6),2.4,-2.6,2); lf((127,107.4),(145,99.6),2.5,-3)
    lf((125.4,105),(141.4,92.6),2.6,-3.2,2); lf((123.6,103.4),(135.6,88),2.6,-3.2); lf((121.6,102.4),(128.6,86.8),2.5,-3,2); lf((120,102),(122.6,89.6),2.1,-2.4)
    # its shade on her brow; the beak in profile: from her crown over her brow, hooked
    S.append(('h',m([(117,103.6),(123,102.6),(125.4,107),(122,105.6),(117.4,105.6)])))
    S.append(('V',m([(124.6,99),(122,97),(117.6,96.6),(112.6,98.4),(109,102),(107.6,107.4),(108.6,113.6),(110.6,109.4),(113.4,107),(117.6,106),(123.6,105.6)])))
    S.append(('U',m([(124.6,99),(122,97),(117.6,96.6),(112.6,98.4),(109,102),(107.6,107.4),(108.2,111),(110,106.6),(113,104.4),(117.6,103.6),(124,103.2)])))
    S.append(('T',m([(121.6,97),(117.6,96.6),(112.6,98.4),(109,102),(107.6,107.4),(107.9,109.4),(109.4,105),(112.4,101.8),(116.6,99.8),(121,99.2)])))
    S.append(('S',m([(119,96.8),(116,97),(112.6,98.4),(109.4,101.6),(110.8,101.4),(113.4,99.6),(116.4,98.4),(119.4,98.2)])))
    S.append(('rows',(119+round(dx),99+round(dy)),['hhh','hhh','.hh'])); S.append(('rows',(112+round(dx),102+round(dy)),['..V','VV.']))
def mantle_side():
    of=dome((128, 128),(12, 9))
    S.append(('h',[(114.6,119),(121,117.6),(131,117.4),(136.6,120),(141,128),(142.4,143),(136,146),(130,141),(124,142),(118,143),(114,139),(112.6,130)]))
    for x,y,w,l,n,t in [(117,131.6,3.4,12,-.8,0),(122.8,131,3.4,10.4,-.2,0),(128.8,129.6,3.5,11,.6,1),(134.8,131,3.6,14,1.4,0),(140,130,3.2,13,2,0),
                        (115,126,3.0,9.6,-1.2,1),(120,125.6,3.4,11,-.6,1),(126,124.8,3.5,11,.2,1),(132,124.8,3.5,11.6,1.2,0),(137.4,125.4,3.2,11,2,0),
                        (117.6,120.6,2.9,8.6,-.8,1),(123,119.8,3.0,9,0,1),(129,119.2,3.1,9,.8,0),(134.2,119.8,2.9,9,1.6,0)]: scale(x,y,w,l,n,of(x,y))
def head_at(dx,dy):
    n=len(S); head(); new=S[n:]; del S[n:]
    for q in new: S.append(('rows',(q[1][0]+dx,q[1][1]+dy),q[2]) if q[0]=='rows' else (q[0],[(x+dx,y+dy) for x,y in q[1]]))
def mantle_swing():
    of=dome((138, 130),(17, 9))
    S.append(('h',[(124,121),(131,119.4),(143,120.4),(151,123.6),(157,131),(156,146),(148,151),(143,145),(138,143),(134,141),(127,138),(118.6,137),(117,130)]))
    for x,y,w,l,n,t in [(152.6,134,3.2,13,2.2,0),(147,136,3.6,15.4,1.0,0),(140.6,135.4,3.5,10,.4,0),(133.6,134,3.4,8.6,0,0),(122,127,3.1,10.4,-2.2,0),(127.6,129.6,3.4,11.6,-1,0),(134,131,3.6,12,0,0),(140.8,130.4,3.6,11,.8,0),(147.2,129.2,3.5,11,2,0),(152.8,127.4,3.1,11,3.4,0),
                        (124.4,124.6,3.1,10,-2,1),(130.4,124.8,3.4,11,-.6,1),(137,125,3.5,11.4,.2,1),(143.8,124,3.4,11,1.4,0),(149.8,122.8,3.1,10.4,2.8,0),
                        (127.6,120.2,2.8,8.4,-1,1),(133,119.8,3.0,9,-.2,1),(139.4,119.8,3.0,9,.8,0),(145.4,119.8,2.8,8.4,2,0)]: scale(x,y,w,l,n,of(x,y))
def ends(w, root, point, notch=None):
    """how broad a flight feather is on either side of its shaft: to the light, and away from it. It ends in a point, cut slantwise from below, never round; `notch`: where its lower side is torn"""
    def of(t):
        b = w*root(t)
        if t < point: return b, b*(.35 if notch and abs(t-notch) < .028 else 1)
        k = (t-point)/(1-point); return w*(1-.42*k*k), w*(1-1.52*k**1.15)
    return of
def quill2(a,b,w,bend=0,lit=1,tipfrom=.3,notch=None):
    """one long flight feather from a to b; bend: bulging to the right of the way down (or up, for one that lies flat). The half toward the light paler, a gleam along that edge, growing to its end"""
    n=30; ax,ay=a; bx,by=b; dx,dy=bx-ax,by-ay; L=math.hypot(dx,dy); ux,uy=dx/L,dy/L; nx,ny=uy,-ux
    vane([(ax+dx*t+nx*bend*4*t*(1-t),ay+dy*t+ny*bend*4*t*(1-t)) for t in [i/n for i in range(n+1)]],ends(w,lambda t:(.45+.4*t/.15) if t<.15 else .85+.15*min(1,(t-.15)/.4),.7,notch),lit,.1,.6,tipfrom)
def vane(M,wide,lit,half,shade,tipfrom=.3):
    """a feather along the points M: its shade on what lies under it, its dark half, the half toward the light, the gleam along that edge"""
    dark,mid,edge,tip=LIT[lit]; n=len(M)-1; T=[i/n for i in range(n+1)]; N=[]; R=range(n+1)
    for i in R:
        p,q=M[max(0,i-1)],M[min(n,i+1)]; gx,gy=q[0]-p[0],q[1]-p[1]; g=math.hypot(gx,gy) or 1; vx,vy=gy/g,-gx/g
        if vx*-.7+vy*-.72<0: vx,vy=-vx,-vy
        N.append((vx,vy))
    at=lambda i,k:(M[i][0]+N[i][0]*k,M[i][1]+N[i][1]*k); W=[wide(t) for t in T]
    up=[at(i,W[i][0]) for i in R]; dn=[at(i,-W[i][1]) for i in R]; inner=lambda i,k: at(i,max(-W[i][1],k))
    if shade: S.append(('h',[at(i,-W[i][1]-shade) for i in R]+[inner(i,0) for i in R][::-1]))
    S.append((dark,up+dn[::-1])); S.append((mid,up+[inner(i,W[i][0]*half) for i in R][::-1]))
    a=int(n*.12); S.append((edge,up[a:]+[inner(i,W[i][0]-1.12) for i in range(a,n+1)][::-1]))
    if tip: k=int(n*tipfrom); S.append((tip,up[k:n]+[inner(i,W[i][0]-1.2) for i in range(k,n)][::-1]))
def far_front():
    for a,b,w,k,t in [((112,129),(104.6,169),3.8,-2,3),((114,131),(110.4,180),3.9,-2,2),((117,132),(116.6,187),3.7,-1.4,1)]: quill2(a,b,w,k,t)
def plume_rear():
    S.append(('h',[(119,111),(118.6,104),(122,98.6),(128,96.6),(134,98.4),(138,104),(138,111),(134,117),(128,119),(122.6,117)]))
    for a,b,w,k,t in [((124,110),(110.6,107),2.3,1.6,0),((124,108),(111.6,99),2.5,2,1),((125,106.6),(116.4,91.6),2.6,1.6,0),((126.6,105.6),(123.4,87.4),2.7,.8,1),((128.6,105.4),(131.4,86.6),2.7,-.8,0),((130.6,106),(139.4,89.6),2.6,-1.6,1),((132,107.4),(145,96),2.5,-2,0),((132.4,109.6),(146.6,104.6),2.3,-2,1)]: leaf(a,b,w,-k,1+t)
    for a,b,w,k,t in [((122.4,108),(115,116),2.2,-1,1),((133,109),(141,115.6),2.2,1,0),((125,108),(121,119.6),2.4,-.6,0),((130.6,108.4),(134.4,119.6),2.4,.6,0),((127.8,107.6),(127.6,120.6),2.5,0,1)]: leaf(a,b,w,k,1)
def quill3(P,w,lit=1,point=.76,shade=1.0,notch=None):
    """a long feather along a curve"""
    vane(spline(P,12),ends(w,lambda t:.5+.5*min(1,t/.3),point,notch),lit,.05 if lit>1 else .35,shade)
def cloak_rear():
    # under it all: her shape, black
    S.append(('h',[(112,119),(104,125),(98,140),(91,154),(80,168),(62,180),(56,190),(66,199),(84,207),(104,210),(120,206),(133,199),(143,188),(145,170),(145,146),(143,128),(136,119)]))
    # the undermost feathers of the train, seen between the others
    for P,l in [([(99,150),(90,168),(72,181),(50,188)],0),([(104,153),(97,172),(80,190),(53,199)],0),([(110,156),(104,178),(91,198),(70,208)],0),([(116,158),(111,182),(103,202),(89,214)],0),([(122,158),(120,182),(116,202),(109,214)],0),([(129,158),(129,180),(128,197),(125,208)],0),([(136,156),(138,174),(139,189),(138,199)],0)]: quill3(P,4.2,l)
    # the train: one sweep from her shoulders out over the floor
    for P,w,l in [([(97,146),(90,162),(74,174),(47,180)],4.6,3),([(101,150),(94,167),(76,182),(42,191)],4.9,2),([(106,153),(100,173),(84,191),(56,204)],5,3),([(111,155),(107,177),(96,197),(77,212)],5,1),([(118,157),(115,181),(109,201),(98,217)],4.9,2),([(125,157),(124,181),(122,199),(117,213)],4.7,0),([(132,155),(134,176),(134.6,192),(132,205)],4.4,1),([(138.6,152),(142,168),(143.6,183),(143,194)],4,0)][::1]: quill3(P,w,l)
    # over them the longer ones of her back
    for P,w,l in [([(100,131),(95,144),(83,158)],4,3),([(104,133),(99,149),(87,167)],4.2,1),([(109,135),(105,153),(96,173)],4.4,2),([(115,136),(112,155),(106,177)],4.4,1),([(121.6,137),(120.6,156),(118,178)],4.4,2),([(128,136),(129,155),(129,175)],4.2,0),([(134,134),(137,151),(138.6,168)],4,1),([(139,131),(142.6,145),(145,158)],3.6,0)]: quill3(P,w,l,point=.72)
    of=dome((121,125),(17,9))
    # her shoulders: small ones, close, only their points in the light; they fall away from her neck, none stands out
    for x,y,w,l,n,t in [(102.8,128,3.1,12,-3.8,1),(107.4,130.4,3.5,13.4,-2.6,0),(113.2,132.6,3.7,14,-1.6,1),(119.4,133.4,3.9,14.6,-.6,0),(125.8,132.4,3.7,14,.4,1),(132,130,3.6,13,1.2,0),(137.6,127.2,3.1,11.4,2.2,0),
                        (105.8,122.8,3,11,-3,1),(110.4,124.8,3.4,11.6,-1.8,0),(116.4,126.8,3.6,12,-.8,0),(122.6,126.8,3.6,12,.2,1),(128.8,125,3.4,11.4,1.2,0),(134,122.6,3,10,2.4,0),
                        (110.6,118.2,2.7,8.6,-2.2,0),(115.2,119.4,3,9.6,-1.2,1),(120.4,120.2,3.2,10.4,-.2,0),(125.8,119.4,3,9.4,.8,1),(130.6,118,2.7,8,2,0),
                        (117.6,115.4,2.6,7,-.6,0),(123,115.2,2.6,7,.4,0)]: scale(x,y,w,l,n,of(x,y))
def sleeve():
    # over her arm where it comes out from under them
    for x,y,w,l,n,t in [(139,125.4,3.2,10,1.8,0),(134.2,121.6,3.3,11,1.8,0),(136.6,117.8,2.7,7.6,2.4,0),(131.4,117,2.8,8.4,1.4,1)]: scale(x,y,w,l,n,1)
def cloak_front():
    # under it all
    S.append(('h',[(135,138),(149,134),(156,147),(166,160),(182,170),(200,176),(196,190),(180,201),(162,205),(146,200),(136,188),(133,168)]))
    # the undermost feathers of the train, seen between the others
    for P in [[(148,152),(160,167),(178,176),(200,179)],[(146,154),(156,173),(172,186),(194,191)],[(144,156),(151,177),(162,195),(181,203)],[(142,156),(145,178),(152,197),(166,210)],[(139,156),(140.6,176),(143,193),(149,205)]][::-1]: quill3(P,4.2,0)
    # the train: one sweep from her shoulder out over the floor
    for P,w,l in [([(149,143),(159,159),(177,168.6),(203,171)],4.5,2),([(147,145),(156,164),(174,178),(207,184)],4.9,1),([(145,147),(152,169),(166,188),(192,199)],5,2),([(143,149),(147.6,174),(157,196),(176,209)],4.9,1),([(140.6,149),(143,175),(148.6,195),(159,211)],4.7,2),([(137.8,148),(138.4,171),(140,188),(144,203)],4.3,0),([(135,146),(133.8,165),(133,179),(133.4,191)],3.8,2)][::-1]: quill3(P,w,l)
    # over them the longer ones of her back
    for P,w,l in [([(150,136),(157.6,149),(169,159.6)],3.9,2),([(147.6,137),(154,153),(165,168)],4.2,1),([(145,138),(149.6,157),(157.6,174)],4.4,2),([(142,138.6),(144.4,158),(149,177)],4.3,0),([(139,138),(139.6,156),(141,174)],4.2,2),([(135.8,137),(134.6,152),(133.8,166)],3.7,1)][::-1]: quill3(P,w,l,point=.72)
def cloak_side():
    S.append(('h',[(129,140),(141,135),(149,150),(160,166),(176,181),(194,193),(186,204),(170,211),(152,213),(138,208),(130,194),(128,168)]))
    for P in [[(140,152),(150,171),(166,186),(190,197)],[(138,154),(145,177),(157,196),(180,209)],[(136,156),(140,180),(149,200),(165,214)],[(133,156),(135.6,180),(140,199),(148,212)]][::-1]: quill3(P,4.2,0)
    for P,w,l in [([(140.6,142),(150,160),(168,177.6),(196,188)],4.6,2),([(139,144),(147,166),(163,187),(193,201)],4.9,1),([(137,146),(143,171),(155,195),(177,211)],5,2),([(135,148),(138.6,175),(146,198),(160,215)],4.9,1),([(133,148),(134.8,175),(138,196),(144,212)],4.6,2),([(130.6,147),(130,168),(129.4,185),(130.4,198)],4.1,1)][::-1]: quill3(P,w,l)
    for P,w,l in [([(141.6,137),(149,150),(160,162.6)],3.9,2),([(139.4,138),(146,155),(156,171.6)],4.2,1),([(137,138.6),(141,158),(148,177)],4.4,2),([(134.2,138.6),(135.8,158),(139,178)],4.3,0),([(131.2,138),(131,155),(131.2,171)],4.0,2)][::-1]: quill3(P,w,l,point=.72)
def quill(a,b,w,bend,dark='k',mid='H',edge='J',tip='G',tipfrom=.72):
    """one long flight feather from a to b, bent aside; the half toward the light paler, a gleam along its edge that grows to its end"""
    n=30; ax,ay=a; bx,by=b; dx,dy=bx-ax,by-ay; L=math.hypot(dx,dy); ux,uy=dx/L,dy/L; nx,ny=uy,-ux
    if ny>0: nx,ny=-nx,-ny      # up is toward the light
    T=[i/n for i in range(n+1)]
    prof=lambda t: w*((.4+.45*t/.15) if t<.15 else .85+.15*min(1,(t-.15)/.4) if t<.74 else math.sqrt(max(0,1-((t-.74)/.26)**2)))
    M=[(ax+dx*t+nx*bend*4*t*(1-t),ay+dy*t+ny*bend*4*t*(1-t)) for t in T]
    N=[]
    for i in range(n+1):
        p,q=M[max(0,i-1)],M[min(n,i+1)]; gx,gy=q[0]-p[0],q[1]-p[1]; g=math.hypot(gx,gy); vx,vy=gy/g,-gx/g
        if vx*nx+vy*ny<0: vx,vy=-vx,-vy
        N.append((vx,vy))
    at=lambda i,k: (M[i][0]+N[i][0]*k,M[i][1]+N[i][1]*k)
    up=[at(i,prof(T[i])) for i in range(n+1)]; dn=[at(i,-prof(T[i])) for i in range(n+1)]
    S.append(('h',[at(i,-prof(T[i])-.7) for i in range(n+1)]+M[::-1]))
    S.append((dark,up+dn[::-1])); S.append((mid,up+[at(i,prof(T[i])*.12) for i in range(n+1)][::-1]))
    S.append((edge,up[5:]+[at(i,max(-prof(T[i]),prof(T[i])-1.15)) for i in range(5,n+1)][::-1]))
    k=int(n*tipfrom); S.append((tip,up[k:n-1]+[at(i,max(-prof(T[i]),prof(T[i])-1.15)) for i in range(k,n-1)][::-1]))
def wing():
    A,W=(146,127),(177,110); on=lambda k: (W[0]+(A[0]-W[0])*k,W[1]+(A[1]-W[1])*k); q=quill2
    # those of the wrist from the top down, then what hangs from the arm; each over the one before
    for k,p,w,t in [(0,(214,87),3.8,3),(0,(221,99),4.2,3),(0,(223,114),4.4,2),(0,(220,129),4.5,2),(.04,(214,143),4.5,1)]: q(on(k),p,w,4.4,t)
    for k,p,w,t in [(.95,(151,186),4.0,1),(.8,(162,186),4.2,1),(.64,(173,182),4.3,0),(.48,(184,176),4.4,0),(.32,(195,167),4.4,1),(.16,(205,156),4.5,1)]: q(on(k),p,w,5,t)
    # over their roots a second row
    for k,p,w,t in [(0,(198,105),3.2,2),(0,(200,116),3.5,2),(.08,(198,127),3.6,1)]: q(on(k),p,w,2.6,t)
    for k,p,w,t in [(.98,(150,158),3.4,1),(.82,(159,160),3.5,1),(.66,(169,158),3.6,0),(.5,(178,153),3.7,0),(.34,(186,146),3.7,1),(.2,(193,137),3.7,1)]: q(on(k),p,w,2.6,t)
    # the arm of the wing: small ones, close
    S.append(('h',[(143,123),(160,112),(176,104.6),(182,106.6),(182,112),(172,119),(156,130),(146,134)]))
    for k,l,w in [(.92,13,2.9),(.74,13,3),(.56,13,3),(.38,12.6,3),(.2,12,3),(.04,11,2.8)]:
        x,y=on(k); q((x-2,y-3.4),(x+l*.62,y+l*.6),w,1.4,2 if k<.8 else 1)
    S.append(('N',[(147,123.4),(160,113.6),(175,105.2),(181,106),(175,106.8),(160,115)]))
def far():
    """the other wing, beyond her: thrown up and back, in shade, only its edges in the light"""
    A,W=(127,121),(113,95); on=lambda k:(W[0]+(A[0]-W[0])*k,W[1]+(A[1]-W[1])*k)
    q=lambda a,b,w,k,t: quill2(a,b,w,k,-2 if t==2 else -1)
    # those of the wrist, from the one that stands highest down; then what hangs from the arm; each over the one before
    for p,w,k,t in [((116,42),3.9,-3,2),((103,43),4.2,-3.6,1),((90,49.6),4.4,-4,2),((79,60),4.4,-4,1),((73,74),4.4,-4,1)]: q(on(0),p,w,k,t)
    for k,p,w,t in [(.96,(101,132),4,0),(.76,(91,124),4.2,0),(.54,(82,113),4.3,1),(.3,(75,98.6),4.4,0)]: q(on(k),p,w,-4,t)
    # a second row over their roots
    for k,p,w,t in [(0,(111,62),3.2,0),(0,(100,65.6),3.4,1),(.06,(92,74),3.5,0),(.24,(90,86),3.5,0),(.46,(94,99),3.5,1),(.68,(100,109),3.5,0),(.88,(108,117),3.3,0)]: q(on(k),p,w,-2.2,t)
    # its arm: small ones, close
    S.append(('h',[(131,124),(119,119),(110.6,106),(108.4,95),(112.6,90),(117.6,94),(123.6,106),(132,117)]))
    for k,p in [(.8,(112,113)),(.58,(107.6,106)),(.36,(104,98)),(.14,(103.4,88.6))]: q((on(k)[0]+2,on(k)[1]+1),p,2.7,-1,0)
    S.append(('k',[(111,101),(109,95),(112.6,91),(116,94),(121,105),(126,114),(118,111)]))
def shed():
    for a,b,w,k in [((52,66),(70,57),2.3,2.4),((188,63),(200,53),2.1,2.0),((60,48),(70,38),1.9,-1.6)]:
        quill(a,b,w,k,tip='G',tipfrom=.5); L=math.hypot(b[0]-a[0],b[1]-a[1]); ux,uy=(b[0]-a[0])/L,(b[1]-a[1])/L
        S.append(('J',[(a[0]+uy*.5,a[1]-ux*.5),(a[0]-ux*3.2+uy*.5,a[1]-uy*3.2-ux*.5),(a[0]-ux*3.2-uy*.5,a[1]-uy*3.2+ux*.5),(a[0]-uy*.5,a[1]+ux*.5)]))
def stride():
    """her gown in the great swing: a long step into the blow; the cloth lies close on the leg that leads, over hip and knee, and all the rest of it flies out behind her with the turn"""
    P=lambda l,*q: S.append((l,list(q)))
    # what is thrown out behind: one long tongue from her hip, its upper side in the light, a second under it; dark where one looks into it
    P('b',(128,142),(140,144),(152,150),(166,156),(184,158),(174,166),(160,169),(150,170),(156,176),(168,181),(152,184),(140,180),(130,172))
    strip([(130,141),(143,144.6),(158,151),(172,155),(185,156.6)],[(131,146),(143,150),(156,157),(168,161),(183,158.6)],'e'); strip([(131,146),(143,150),(156,157),(168,161),(183,158.6)],[(131,152),(141,156),(152,163),(163,166),(175,164.6)],'d')
    strip([(131,154),(139,160),(149,169),(159,175.6),(170,180.6)],[(131,160),(136,167),(144,175.6),(153,181),(163,183)],'d'); strip([(131,154),(139,160),(149,169),(159,175.6),(170,180.6)],[(131,155.6),(138,162),(147,171),(156.6,177.6),(168,181.4)],'e',.2,1)
    strip([(131,160),(136,167),(144,175.6),(153,181),(163,183)],[(130,164),(133,171),(139,179),(147,184.6),(155,185)],'x'); strip([(132,163),(135,169),(141,177),(149,183)],[(131,165),(134,171.6),(139.4,179),(146.6,184)],'y')
    # between: the cloth that falls from her hip behind the leg, lifted at its hem
    P('c',(119,146),(131,142),(134,154),(136,166),(139,178),(141,187),(132,191.6),(124,188),(115,192),(108,186),(112,168))
    strip([(127,146),(129,160),(131,174),(136,188)],[(131,146),(133.6,160),(136.6,174),(141.6,186.6)],'d'); strip([(121,152),(121.6,166),(121,178),(124,188.6)],[(125,152),(126,166),(127,178),(132.6,191)],'b'); strip([(129,156),(131,168),(134,179),(138.4,188)],[(130.4,156),(133,168),(136.6,179),(141,187)],'y',.35,1)
    # the leg that leads: thigh, knee, shin under the cloth, the shin upright: a lunge
    strip([(117,141),(110.6,150),(106,159),(106,173),(105,190)],[(127,143),(124,155),(119,166),(116,178),(116,193)],'d')
    strip([(117,141),(110.6,150),(106,159),(106,173),(105,190)],[(122.6,142),(118.4,153),(112.6,162.6),(111,176),(110.6,192)],'e'); strip([(117,142.6),(110.8,151),(106.4,159.6),(106,166)],[(119.4,143.6),(113.8,153),(109.4,161.6),(108.4,168)],'f',.08,1); strip([(106.2,173),(105.8,182),(105.4,190)],[(108.2,173.6),(107.8,182.6),(107.6,191)],'f',.1,.9)
    # drawn from the knee: three folds, each its own way
    ribbon([(108.6,162.6),(116,169.6),(122,180),(124,189)],[.4,1.5,1.7,.5],[('b',-1,1)]); ribbon([(110,160.6),(120,163.4),(129,171)],[.4,1.2,.3],[('c',-1,1)]); ribbon([(108,169),(112.4,179),(113,189)],[.3,1.0,.4],[('c',-1,1)])
    # the foot that leads, clear of the blade
    P('t',(105.6,189),(112,191),(110,194.4),(104,196.6),(97.6,196.8),(98.4,194.6),(103,192.2)); P('v',(105.6,189),(111,190.6),(108.4,193.4),(103,195.4),(97.6,195.8),(98.4,194.6),(103,192.2)); P('w',(105.4,189.2),(108.6,190.6),(105.4,193),(99.4,194.8),(103,192.2))
def arm():
    """her near arm in the great swing: out from under the feathers of her shoulder, the elbow bent, the forearm along the shaft"""
    skin=[('t',-1,1),('u',-.62,1),('v',-.15,1),('w',.3,1)]
    ribbon([(147.4,129),(152.4,138.6),(151,147.6)],[2.7,2.6,2.2],skin,up=(-1,-.35)); ribbon([(151.4,148.4),(140,147),(127.4,143)],[2.3,2.1,1.6],skin,up=(-.2,-1))
    for x,y,w,l,n,t in [(144.4,124.6,3.4,10,1,1),(150.4,123.6,3.4,10.4,2,1),(147.4,121,3.1,8.6,1.4,2)]: scale(x,y,w,l,n,t)
if __name__ == '__main__':
    F = 'queen_raven.ts'
    head(); mantle_front(); throat(); lay(F, 'PLUMES', 'front', (94, 86, 152, 154), (122, 110))
    cloak_front(); lay(F, 'CLOAK', 'front', (90, 100, 216, 222), (122, 110)); far_front(); lay(F, 'FAR', 'front', (90, 100, 212, 214), (122, 110))
    mantle_side(); head_side(); lay(F, 'PLUMES', 'side', (100, 82, 152, 154), (122, 109)); cloak_side(); lay(F, 'CLOAK', 'side', (90, 100, 214, 224), (122, 109))
    cloak_rear(); lay(F, 'CLOAK', 'rear', (36, 96, 160, 226), (128, 109)); plume_rear(); sleeve(); lay(F, 'PLUMES', 'rear', (90, 70, 170, 140), (128, 109))
    cloak_rear(); lay(F, 'CLOAK', 'back', (36, 96, 160, 226), (131, 108)); sleeve(); head_side(9, -1); lay(F, 'PLUMES', 'back', (90, 70, 190, 140), (131, 108))
    mantle_swing(); head_at(16, -1); lay(F, 'PLUMES', 'swing', (112, 84, 166, 148), (139, 111)); stride(); lay(F, 'STRIDE', 'swing', (80, 136, 190, 202), (139, 111)); arm(); lay(F, 'ARM', 'swing', (120, 110, 164, 160), (139, 111)); far(); wing(); lay(F, 'OPENED', 'swing', (26, 32, 228, 194), (139, 111)); shed(); lay(F, 'SHED', 'swing', (26, 32, 228, 194), (139, 111))
