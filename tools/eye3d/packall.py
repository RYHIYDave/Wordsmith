# every group that has all its pictures, side by side: each writes its own bin; the manifest is put together here
import sys,json,os; from concurrent.futures import ProcessPoolExecutor
import pack,pack2,shots
raw,out=sys.argv[1:3]; want=sys.argv[3:]
def job(g):
    m=dict(groups={}); f=f'{out}/feast.json'; full=json.load(open(f)); m['belly']=full['belly']
    if g in shots.GROUPS or g=='front': pack.painted(m,out,raw,g)
    elif g=='eye': pack.eyes(m,out,raw)
    elif g=='limb': pack.limbs(m,out,raw)
    else: pack2.DO[g](m,out,raw)
    return g,m
if __name__=='__main__':
    ok=[]; 
    for g in want or ['front']+[g for g in shots.GROUPS if g not in pack.FRONT]+['eye','limb']+list(pack2.DO):
        if (g in shots.GROUPS or g=='front') and not all(os.path.exists(f'{raw}/{q[0]}.npz') for g1 in (pack.FRONT if g=='front' else [g]) for q in shots.GROUPS[g1][1]): print('not yet',g); continue
        if g in ('bed','room') and not os.path.exists(f'{raw}/{g}.npz'): print('not yet',g); continue
        if g=='drowned' and not os.path.exists(f'{raw}/man249.npz'): print('not yet',g); continue
        ok.append(g)
    res=[]
    with ProcessPoolExecutor(3) as ex:
        for g,m in ex.map(job,ok): res.append((g,m))
    f=f'{out}/feast.json'; full=json.load(open(f)); full['depth']=[pack.D0,pack.D1]; full.pop('ramps',0)
    import numpy as np; T=np.concatenate([pack.table(r) for _,r in pack.TABLES]); open(f'{out}/inks.bin','wb').write(np.round(T.reshape(len(T),36,3)).clip(0,255).astype(np.uint8).tobytes()); full['inks']=dict(file='inks.bin',w=36,h=len(T))
    for g,m in res:
        full['groups'].update(m['groups'])
        if g=='limb': full['limbs']=m['limbs']
        if g=='room': full['belly']=m['belly']
    used={v['file'] for v in full['groups'].values()}|{'inks.bin','sea.bin','limb.bin','belly.bin','feast.json'}
    for x in os.listdir(out):
        if x not in used: os.remove(f'{out}/{x}')
    json.dump(full,open(f,'w'),separators=(',',':')); print(f'{sum(os.path.getsize(out+"/"+x) for x in os.listdir(out))/1048576:.2f} MB in all')
