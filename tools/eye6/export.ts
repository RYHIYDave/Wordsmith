import { add3, axes, h3, spline, vn, type V } from './art/eye_eats';
import { eye, head, Heap, REC, SIZE } from './art/eye_bog';
import { writeFileSync } from 'node:fs';
const op=Number(process.argv[2] ?? 58), out=process.argv[3] ?? 'n6head.json';
const lean = (x: number, z: number, yaw = 0): any => axes([x, 1, z], [Math.sin(yaw), 0, Math.cos(yaw)]);
const H=new Heap(); const A={ p:[0,-128+5*Math.sin(1),0] as V, ax: lean(0.012*Math.sin(2),0.06), open:[op,op-4] as [number,number], face:32, to:[0,-60,420] as V };
head(H,A);
// the skin's own noise, at the places of a table: python reads it back
const lump: number[][][]=[]; for(let i=0;i<2;i++){const t:number[][]=[]; for(let a=0;a<64;a++){const r:number[]=[]; for(let v=0;v<120;v++){const A0=-1.7+3.4*a/63, V0=-120+600*v/119; const hill=0; r.push(1+(0.16+0.3*hill)*(vn(A0*1.3+5,V0*0.011,i*9+3)-0.45)+0.1*(vn(A0*4,V0*0.03,i+20)-0.5));} t.push(r);} lump.push(t);}
const slabs: any[]=[]; for(const t of H.tris) slabs.push([t.id,t.m,...t.a,...t.b,...t.c,...t.n]);
writeFileSync(out,JSON.stringify({A,SIZE,rec:REC,tris:slabs,eyes:H.eyes,lump}));
const c:any={}; for(const t of H.tris) c[t.m]=(c[t.m]??0)+1; console.log(H.n,c,REC.teeth.length,REC.slits.length);
const E=new Heap(); eye(E,[0,0,0],[0,-0.28,0.96],{}); writeFileSync('n6eye.json',JSON.stringify(E.tris.map(t=>[t.id,t.m,...t.a,...t.b,...t.c])));
