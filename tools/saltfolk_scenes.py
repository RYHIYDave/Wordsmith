# THE SALT MONSTERS' STILLS: where each stands (python3 tools/saltfolk_scenes.py <dir> writes <dir>/scenes.json for scripts/saltfolk/look.gd).
import json,sys,math,random
S=sys.argv[1]
def W(n,x,y,sh=14): return [n,x,y,sh]
sw=lambda d,x,y:[[f"fx_ripples_{d}",x,y,0],[f"worm_swim_{d}",x,y,0]]
rest=[*sw(0,-470,-40),W("worm_rear_0",-300,-50,9),W("crab_shut_0",-165,-60,26),W("crab_stand_0",150,-60,30),W("crab_stand_2",290,-50,30),W("cult_stand_0",410,-40,20),W("cult_stand_2",500,-40,20),
 *sw(1,-490,70),W("worm_rear_1",-300,95,9),W("crab_shut_3",-150,140,26),W("crab_stand_1",150,140,30),W("crab_stand_3",290,140,30),W("cult_stand_1",410,150,20),W("cult_stand_3",500,150,20)]
blow=[W("worm_leap_0",-75,-45,15),W("cult_open_2",150,-50,20),W("crab_down_1",-95,75,30),W("worm_leap_3",95,65,15),
 W("crab_top_0",-430,-60,28),W("crab_down_0",-280,-50,30),W("cult_open_0",330,-60,20),W("worm_leap_2",520,-30,15),
 W("crab_top_1",-470,120,28),W("cult_open_1",-300,150,20),W("worm_leap_1",290,130,15),W("crab_top_3",440,130,28)]
more=[W("cult_beat_0",-300,-70,20),W("cult_beat_2",-215,-70,20),W("cult_beat_1",-330,100,20),W("worm_stranded_0",-120,60,20),W("worm_stranded_3",150,110,20),W("crab_naked_0",150,-50,22),W("crab_naked_2",270,-30,22),W("crab_naked_1",290,100,22),W("cult_salt_0",420,-40,22),W("cult_salt_1",430,110,22)]
h=[]
# the crabs' wall, closing round him from the right
for i in range(9):
    a=math.radians(-70+i*20); x=270*math.cos(a); y=165*math.sin(a)+15
    n="stand" if i not in(3,4,6) else ("top" if i!=4 else "down")
    d=2 if y<55 else 3
    h.append(W(f"crab_{n}_{d}",x,y,30))
for x,y,s in((-480,90,0),(-400,195,1),(400,-120,2),(505,-60,3),(-150,-190,2),(-235,190,0),(545,60,1)): h.append(W(f"crab_shut_{s}",x,y,26))
h+= [W("crab_naked_0",-215,-105,22)]
# his young: leaping from three sides, swimming in
h+=[W("worm_leap_0",-85,-40,15),W("worm_leap_1",-90,85,15),W("worm_leap_2",85,-62,15)]
for d,x,y in((0,-330,-60),(0,-410,-10),(1,-255,70),(1,-440,60),(0,-290,25),(1,-190,140),(0,-450,-95)): h+=sw(d,x,y)
h+=[W("worm_rear_0",-215,-15,9),W("worm_rear_2",140,20,9),W("worm_stranded_3",70,95,20),W("worm_rear_1",-120,165,9)]
# the callers
h+=[W("cult_beat_0",-60,-165,20),W("cult_beat_2",35,-165,20),W("cult_open_2",165,-150,20),W("cult_open_0",-310,-140,20),W("cult_stand_2",330,-95,20),W("cult_stand_3",430,90,20),W("cult_stand_3",380,160,20),W("cult_salt_1",-60,60,0) if False else W("cult_stand_1",-500,175,20),W("cult_salt_0",270,-190,22)]
print("horde",sum(not p[0].startswith("fx") for p in h))
json.dump({"rest":{"at":[45,45],"put":rest},"blow":{"at":[45,45],"put":blow},"more":{"at":[23,67],"put":more},"horde":{"at":[45,45],"put":h}},open(S+"/scenes.json","w"))
