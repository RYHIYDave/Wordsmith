# DOES A LIST STEP BACK? python3 tools/city_two_order.py: names each list that shows a picture again after a later one: (list, frame), from the baked files of
# the city's and the palace's small ones. (A move that ends in the pose it began with is named too: harmless.) Lists that go round are left out.
import json, sys; sys.argv = ['x', '/tmp', 'none']
exec(open('tools/city_two_sheet.py').read())
def back(F):
    bad=[]
    for l,n in enumerate(F.lists):
        if n in ('idle','walk','doze') or n.startswith('glide'): continue
        k=[F.at[a] for a in sorted(a for a in F.at if a[0]==0 and a[1]==l)]
        seen={}
        for i,q in enumerate(k):
            if q in seen and seen[q]!=i-1: bad.append((n,i))
            seen[q]=i
    return bad
for w,*_ in ALL: print(w,back(new(w)))

for d,pre in (('city_small','city_'),('palace_small','palace_')):
    for k in json.load(open(f'godot/assets/{d}/lists.json')): print(d,k,back(Fig(f'godot/assets/{d}',k,f'godot/assets/{d}/lists.json')))
