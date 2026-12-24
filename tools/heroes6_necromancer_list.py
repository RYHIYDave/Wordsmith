# The figures on her pages: python3 tools/heroes6_necromancer_list.py <list.json>, for tools/heroes6_necromancer_actors.ts
import json,sys
L=[]
def her(n,m,f,side,**o): L.append([n,'her',m,f,side,o])
def dead(n,m,f,side,who=0): L.append([n,'dead',m,f,side,who])
her('stand','stand',0,'front',dead=3); her('stand0','stand',0,'front',dead=0); her('stand5','stand',0,'front',dead=5); her('standt','stand',0,'toward',dead=3);her('standl','stand',0,'frontL',dead=5)
her('behind','stand',0,'back',dead=3); her('behinda','stand',0,'away',dead=3)
for m,fs in (('tap1',(6,8,9,10)),('tap2',(3,7,9,10,11)),('tap3',(7,9,10,14)),('hold',(4,6,9)),('roll',(1,2,3,4,5,6,7,8,9,11))):
    for f in fs:
        for s in ('side','front'): her(f'{m}_{f}_{s}',m,f,s,dead=3,fx=1)
for k,d in ((0,5),(1,3),(2,1),(3,0)):
    for s in ('side','front','frontL','back'): her(f'big{k}_{s}',f'big_{k}',4,s,dead=d)
for s in ('side','front'):
    her(f'go_{s}','big_go3',10,s); her(f'wait_{s}','big_wait',0,s); her(f'catch_{s}','big_end',3,s,dead=0)
for s in ('front','side','toward','frontL','sideL','back','away'):
    for w in (0,1): dead(f'd_{s}{w}','dead_stand',w*15,s,w)
    dead(f'dhit_{s}','dead_strike',8,s); dead(f'dwind_{s}','dead_strike',5,s); dead(f'drun_{s}','dead_run',2,s); dead(f'drun2_{s}','dead_run',8,s); dead(f'dleap_{s}','dead_leap',8,s); dead(f'dleap1_{s}','dead_leap',5,s)
for f in (0,9,14): dead(f'rise_{f}','dead_rise',f,'front',1)
for f in (3,8,11): dead(f'crum_{f}','dead_crumble',f,'side',2)
for f in (1,3,7): dead(f'burst_{f}','dead_burst',f,'front',3)
for i,t in enumerate((0,40,100,160,220)):
    for s in ('side','front'): L.append([f'wheel{i}_{s}','wheel',t,s,3])
for i in range(12): L.append([f'bone{i}','bone',i%3,i*31])
for f in (20,38,46,58): her(f'fall_{f}','fall',f,'front')
for i in range(8):
    L.append([f'small{i}','dead',['dead_run','dead_strike','dead_stand','dead_run'][i%4],[2,8,4,9][i%4],['front','side','front','side'][i%4],i,0.66])
L.append(['giant','dead','dead_strike',10,'front',1,2.5]); L.append(['giantw','dead','dead_strike',6,'side',1,2.5])
her('souls','big_1',4,'front',dead=0); her('fallen','fall',58,'front')
json.dump(L,open(sys.argv[1],'w'))
