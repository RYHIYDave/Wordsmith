// THE RED TROLL'S CHARGE AS THE GAME PLAYS IT, MEASURED WITH THE FORCE CARD'S OWN ARITHMETIC (tools/force_card.mjs measure; H 49, his
// painted side 0, game px): the gather (chargeWind), the run (charge, looped) to a hero D tiles off and on 1.3 tiles past him, then the
// stop (chargeStop), carried over the floor as the game carries him (godot/scripts/monster_moves.gd RUSH: 11 tiles a second, 1.3 past,
// the stop 1.2 tiles over 0.4 s: rush_stop_travel). The weapon point is the front of his chest (his body is the weapon), the chest its
// middle. For the main chat's ruling on the rows a charge cannot meet (docs/art/attacks/guardian/charge/STOPPED.md).
//   npx esbuild tools/guardian_charge_numbers.ts --bundle --platform=node --format=esm --outfile=<tmp>.mjs \
//     --external:./force_card.mjs && D=4 node <tmp>.mjs        (run from the repository's root; D the hero's distance in tiles)
import { GD_CLIPS, poseAt } from '../src/art/brute2_moves';
import { sculptBrute, segsOf, TILE3, GUARD_K } from '../src/art/brute2_sculpt';
import { measure } from './force_card.mjs';
const D=+(process.env.D||'4');
const pt=(q:any,carry:number,p:number[])=>{const d=sculptBrute('front',q,45);const a=d.at(segsOf(q).chest(p as any));const o=d.at([0,0,0]),x=d.at([1,0,0]);const k=carry*TILE3/GUARD_K;return [((a[0]+(x[0]-o[0])*k)-190)/2,((a[1]+(x[1]-o[1])*k)-230)/2];};
const W:any[]=[],C:any[]=[];
const cw:any=GD_CLIPS.chargeWind,cr:any=GD_CLIPS.charge,cs:any=GD_CLIPS.chargeStop;
for(let i=0;i<cw.frames;i++){const q=poseAt(cw,i/30);W.push(pt(q,0,[12,0,40]));C.push(pt(q,0,[0,0,40]));}
const runF=Math.round((D+1.3)/11*30);let contact=-1;
for(let i=1;i<=runF;i++){const tl=i/30*11;const q=poseAt(cr,(i/30)%cr.long);W.push(pt(q,tl,[12,0,40]));C.push(pt(q,tl,[0,0,40]));if(contact<0&&tl>=D)contact=W.length-1;}
const base=(runF/30)*11;
for(let i=1;i<cs.frames;i++){const t=i/30;const k=Math.min(1,t/0.4);const n=11*0.4/1.2;const tl=base+1.2*(1-Math.pow(1-k,n));const q=poseAt(cs,t);W.push(pt(q,tl,[12,0,40]));C.push(pt(q,tl,[0,0,40]));}
const a:any={move:'charge',class:'BOSS',made:'new',view:'side 0',points:'tools/guardian_charge_numbers.ts',H:49,struckH:31,weapon:W,chest:C,target:W[contact],beats:{start:0,contact,end:W.length-1},gameHitFrame:contact,endsOn:'through'};
const n=measure(a);console.log('D',D,'frames',W.length,'contact',contact,JSON.stringify({strikeFrames:n.strikeFrames,strikePath:+n.strikePath.toFixed(3),strikePeak:+n.strikePeak.toFixed(3),bodyRange:+n.bodyRange.toFixed(3),windupPath:+n.windupPath.toFixed(3),windupToStrike:+n.windupToStrike.toFixed(2),afterCalm:+n.afterCalm.toFixed(2),fastestInStrike:n.fastestInStrike,noStutter:n.noStutter,followPath:+n.followPath.toFixed(2),holdShort:n.holdShort}));
