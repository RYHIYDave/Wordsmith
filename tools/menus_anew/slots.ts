import { writeFileSync } from 'node:fs';
import { KINDS, UNIQUES, BUTTONS, paintThing } from '../src/art/items_anew';
const put=(n:string,px:any)=>writeFileSync('/tmp/items/'+n+'.rgba',Buffer.concat([Buffer.from(Uint32Array.of(px.w,px.h).buffer),Buffer.from(new Uint8Array(px.d.buffer??px.d))]));
const up=(t:any,m:number,n:number)=>paintThing({...t,k:(t.k??1)*m,size:n,at:[(t.at?.[0]??0)*m,(t.at?.[1]??0)*m]});
for (const k in KINDS) for (const q of [0,1,2]) put(`s_${k}:${q}`,up(KINDS[k](q),1.45,66));
for (const k in UNIQUES) put(`s_u:${k}`,up(UNIQUES[k],1.45,66));
for (const k in KINDS) for (const q of [0,1,2]) put(`b_${k}:${q}`,up(KINDS[k](q),1.27,56));
for (const k in UNIQUES) put(`b_u:${k}`,up(UNIQUES[k],1.27,56));
