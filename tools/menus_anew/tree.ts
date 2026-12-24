import { writeFileSync } from 'node:fs';
import { TREE, KINDS, UNIQUES, FLASK, STONES, BUTTONS, paintThing } from '../src/art/items_tree';
const put=(n:string,px:any)=>writeFileSync('/tmp/items/'+n+'.rgba',Buffer.concat([Buffer.from(Uint32Array.of(px.w,px.h).buffer),Buffer.from(new Uint8Array(px.d.buffer??px.d))]));
for(const k in TREE) put('tree_'+k,paintThing(TREE[k]));
for(const [k,t] of Object.entries({...STONES,...BUTTONS})) put('big_'+k,paintThing({...t,k:(t.k??1)*3,size:(t.size??48)*3,at:[(t.at?.[0]??0)*3,(t.at?.[1]??0)*3]}));
put('big_potion',paintThing({...FLASK,k:(FLASK.k??1)*1.5,size:72}));

const up=(t:any,m:number,n:number)=>paintThing({...t,k:(t.k??1)*m,size:n,at:[(t.at?.[0]??0)*m,(t.at?.[1]??0)*m]});


for (const [k,t] of Object.entries(STONES)) { put('st2_'+k,up(t,2,48)); put('st6_'+k,up(t,6,144)); }
for (const [k,t] of Object.entries(BUTTONS)) put('ab_'+k,up(t,1.75,56));
for (const [k,t] of Object.entries(BUTTONS)) put('ab40_'+k,up(t,1.25,42));
put('potion40',up(FLASK,1.15,60));
for (const [k,t] of Object.entries(STONES)) put('st15_'+k,up(t,1.5,36));
