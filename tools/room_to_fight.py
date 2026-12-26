# ROOM TO FIGHT: a boss's hall is full along its walls and free in its middle. For each hall below, what stands in the way of the largest free circle, or in the open further
# than two tiles from a wall, is given a place by the wall, the nearest there is (or, with none left, taken away). Read by godot/scripts/room_to_fight.gd, which lays it on the
# map, and by src/art/room_to_fight.ts, whose painters stand the things there; both only where the floor is painted anew: today's floor stays as it is.
#   python3 tools/room_to_fight.py   ->  godot/assets/room_to_fight.json {laying: [[name, x, y, new x, new y] or [name, x, y] or ['-', x, y] shut, ...]}   (tiles' middles)
import collections,gzip,json,math,os
def rd(p): return json.load(open(p) if os.path.exists(p) else gzip.open(p+'.gz','rt'))
# [floor, layings, a point in the hall (by the boss's own place, his kind), how wide the free circle may be asked for, what never moves]
# (the chieftain's fire burns in the middle of his meadow, as on the page of his fight: he eats at it, and rolls over it)
HALLS=[('floor9',['floor9','floor9_n1','floor9_n2','floor9_n3'],'warchief',11.0,["the trolls' fire"]),
       ('floor9',['floor9','floor9_n1','floor9_n2','floor9_n3'],'mistwolf',12.0,[]),
       ('floor13',['floor13'],'scraper',12.0,[]),('floor16',['floor16'],'princess',12.0,['a terrace wall'])]
out=collections.OrderedDict()
for base,lays,kind,want,stays in HALLS:
  T=rd(f'tools/{base}_things.json')
  for lay in lays:
    L=rd(f'godot/assets/{lay}/layout.json'); w,h=L['w'],L['h']; ti=L['tiles']; cut=L.get('cut') or [0]*(w*h)
    walk=list(L['walk'])
    for m in out.get(lay,[]):
      walk[int(m[2])*w+int(m[1])]=0 if m[0]=='-' else 1
      if len(m)>3: walk[int(m[4])*w+int(m[3])]=0
    M=[m for m in rd(f'godot/assets/{lay}/monsters.json')['monsters'] if m['kind']==kind][0]; bx,by=M['x'],M['y']
    t=(T[lay] if lay in T else T); t=t['things'] if isinstance(t,dict) else t
    floor=lambda x,y: 0<=x<w and 0<=y<h and ti[y*w+x]==1 and not cut[y*w+x]
    rooms=[r for r in L['rooms'] if r['x']<=bx<r['x']+r['w'] and r['y']<=by<r['y']+r['h']]
    r=min(rooms,key=lambda r:r['w']*r['h']); X0,Y0,X1,Y1=r['x']-1,r['y']-1,r['x']+r['w']+1,r['y']+r['h']+1
    # (its own ground: from the boss, over floor whatever stands on it, within his room)
    s=min(((x,y) for x in range(X0,X1) for y in range(Y0,Y1) if floor(x,y)),key=lambda q:math.hypot(q[0]+.5-bx,q[1]+.5-by)); hall={s}; st=[s]
    while st:
      x,y=st.pop()
      for a,b in ((1,0),(-1,0),(0,1),(0,-1)):
        q=(x+a,y+b)
        if q not in hall and X0<=q[0]<X1 and Y0<=q[1]<Y1 and floor(*q): hall.add(q); st.append(q)
    # (floor beyond the room's own box, a way in, is no wall)
    solid=[(x,y) for x in range(X0-1,X1+1) for y in range(Y0-1,Y1+1) if not floor(x,y)]
    dist=lambda px,py,B: min(math.hypot(max(x-px,0,px-x-1),max(y-py,0,py-y-1)) for x,y in B)
    # the middle: where the empty hall is widest, near him
    # (as wide as is asked for or as the walls let it be; and of such places the one with the least standing in it)
    inn=[q for q in t if q[3] and (int(q[1]),int(q[2])) in hall and not walk[int(q[2])*w+int(q[1])] and q[0] not in stays]
    mids=[(min(dist(a/2,b/2,solid),want/2),a/2,b/2) for a in range(X0*2,X1*2) for b in range(Y0*2,Y1*2) if (a//2,b//2) in hall]
    R=max(m[0] for m in mids)
    cx,cy=min((sum(dist(a,b,[(int(q[1]),int(q[2]))])<R for q in inn)+0.05*math.hypot(a-bx,b-by),a,b) for d,a,b in mids if d>R-0.05)[1:]
    # (a thing wider than a tile: the tiles beside it that nothing else explains are its)
    own=collections.defaultdict(list); its={(int(q[1]),int(q[2])) for q in t}
    for x,y in hall:
      if not walk[y*w+x] and (x,y) not in its and inn:
        q=min(inn,key=lambda q:math.hypot(q[1]-x-.5,q[2]-y-.5))
        if math.hypot(q[1]-x-.5,q[2]-y-.5)<1.6: own[id(q)].append((x,y))
        else: print('   nobody\'s:',x,y)
    # (round the corners too: a nook that is left only cornerwise is not shut)
    def flood(W,corners=False):
      q=(int(L['start']['x']),int(L['start']['y'])); c={q}; z=[q]
      while z:
        x,y=z.pop()
        for a,b in ((1,0),(-1,0),(0,1),(0,-1))+(((1,1),(1,-1),(-1,1),(-1,-1)) if corners else ()):
          n=(x+a,y+b)
          if n not in c and 0<=n[0]<w and 0<=n[1]<h and W[n[1]*w+n[0]]: c.add(n); z.append(n)
      return c
    was=flood(walk); was8=flood(walk,True)
    go=[q for q in inn if dist(cx,cy,[(int(q[1]),int(q[2]))])<R or dist(q[1],q[2],solid)-0.5>2.0 or any(dist(cx,cy,[c])<R for c in own[id(q)])]
    doors=[(d['middle']['x'],d['middle']['y']) for d in L['doors']]+[(z['x'],z['y']) for z in L.get('stairs',[])]
    left=[]; more=[]
    freed={}
    for q in go:
      freed[id(q)]=[(int(q[1]),int(q[2]))]+own[id(q)]
      for x,y in freed[id(q)]: walk[y*w+x]=1
    put=set()
    for q in sorted(go,key=lambda q:-dist(q[1],q[2],solid)):
      def good(x,y):
        if (x,y) not in hall or not walk[y*w+x] or dist(cx,cy,[(x,y)])<R: return False
        if any(math.hypot(x+.5-a,y+.5-b)<2.6 for a,b in doors): return False
        ok=False
        for a,b in ((1,0),(-1,0),(0,1),(0,-1)):
          if not floor(x+a,y+b) and all(floor(x-a*k,y-b*k) and walk[(y-b*k)*w+x-a*k] for k in (1,2,3)): ok=True
        return ok
      for x,y in sorted(hall,key=lambda p:math.hypot(p[0]+.5-q[1],p[1]+.5-q[2])):
        if not good(x,y): continue
        walk[y*w+x]=0
        put.add((x,y))
        if not was-flood(walk)-put and not was8-flood(walk,True)-put: left.append([q[0],q[1],q[2],x+.5,y+.5]); break
        put.discard((x,y))
        walk[y*w+x]=1
      else: left.append([q[0],q[1],q[2]])
      for x,y in own[id(q)]: left[-1:]=[left[-1]]; more.append(['',x+.5,y+.5])
    # (a nook of free ground nobody can come to: shut, so that nothing is ever set down in it)
    come=flood(walk); nooks=[['-',x+.5,y+.5] for y in range(Y0,Y1) for x in range(X0,X1) if floor(x,y) and walk[y*w+x] and (x,y) not in come]
    out.setdefault(lay,[]).extend(left+more+nooks)
    now=[(x,y) for x in range(X0-1,X1+1) for y in range(Y0-1,Y1+1) if not floor(x,y) or not walk[y*w+x]]
    c=max((dist(a/2,b/2,now) for a in range(X0*2,X1*2) for b in range(Y0*2,Y1*2) if (a//2,b//2) in hall and walk[(b//2)*w+a//2]))
    print(lay,kind,'nooks',len(nooks),'circle now',round(2*c,1),'| moved',sum(len(m)>3 for m in left),'taken away',[m[0] for m in left if len(m)==3])
json.dump(out,open('godot/assets/room_to_fight.json','w'),indent=0)
