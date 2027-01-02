// THE CLERIC DRAWN LARGE, CHECKED BY NUMBERS: her standing, running and town stand.   npx tsx tools/first/cleric_check.ts
//   the foot on the floor stays on its place of the floor; bones never stretch; the haft stays in her fist; the flail's head is over the floor, on its chain's length, and never in her body or a leg; the loop closes;
//   her legs do not come through the habit; both feet reach the floor; the shield is pushed out ahead of her, square to the way she looks, at the height of her chest (in town there is none).
import { CF_BODY as B, CF_FLAIL, CF_SHIELD, CF_LINE, haftOf } from '../../src/art/first/cleric_bones';
import { CF_STANDING, frameOf } from '../../src/art/first/cleric_stand';
import { add, dot, len, lerp3, mul, sub } from '../../src/art/skeleton';
import type { V3 } from '../../src/art/skeleton';
let bad = 0;
const say = (ok: boolean, what: string): void => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${what}`); };
const off = (p: V3, a: V3, b: V3): number => { const d = sub(b, a), t = Math.max(0, Math.min(1, dot(sub(p, a), d) / (dot(d, d) || 1))); return len(sub(p, lerp3(a, b, t))); };
for (const m of Object.values(CF_STANDING)) {
  const F = Array.from({ length: m.frames }, (_, f) => frameOf(m, f)), step = (m.stride ?? 0) / m.frames;
  let slide = 0, low = 1e9, bone = 0, chain = 0, near = 1e9, foot = 1e9, through = -1e9, held = 0;
  F.forEach(({ s, around }, f) => {
    const n = F[(f + 1) % m.frames].s, head = around.head as V3, { tip } = haftOf(s);
    for (const S of ['L', 'R'] as const) {
      // (the lowest of its sole's two ends in both pictures: that end stands)
      for (const e of [`heel${S}`, `toe${S}`] as const) { if (s[e][2] < 0.25 && n[e][2] < 0.25) slide = Math.max(slide, Math.abs(n[e][0] - s[e][0] + step), Math.abs(n[e][1] - s[e][1])); foot = Math.min(foot, s[e][2]); }
      bone = Math.max(bone, Math.abs(len(sub(s[`knee${S}`], s[`hip${S}`])) - B.thigh), Math.abs(len(sub(s[`ankle${S}`], s[`knee${S}`])) - B.shank), Math.abs(len(sub(s[`elbow${S}`], s[`shoulder${S}`])) - B.upperArm), Math.abs(len(sub(s[`hand${S}`], s[`elbow${S}`])) - B.foreArm));
      near = Math.min(near, off(head, s[`hip${S}`], s[`knee${S}`]) - CF_FLAIL.iron - B.legR[0], off(head, s[`knee${S}`], s[`ankle${S}`]) - CF_FLAIL.iron - B.legR[1], off(head, s[`shoulder${S}`], s[`elbow${S}`]) - CF_FLAIL.iron - B.armR[0]);
    }
    near = Math.min(near, off(head, s.pelvis, s.neck) - CF_FLAIL.iron - B.ribDeep);
    low = Math.min(low, head[2] - CF_FLAIL.iron); chain = Math.max(chain, len(sub(head, tip)) - CF_LINE);
    held = Math.max(held, off(s.handR, haftOf(s).butt, tip));
    // (the habit's points against the bare legs under it)
    for (const sheet of (around.cloth ?? []).slice(0, -1)) for (const row of sheet.slice(3)) for (const p of row) for (const S of ['L', 'R'] as const) through = Math.max(through, B.legR[1] - off(p, s[`hip${S}`], s[`knee${S}`]), B.legR[2] - off(p, s[`knee${S}`], s[`ankle${S}`]));
  });
  // (THE SHIELD: how far the arm goes off the way she looks, how far the pane is turned from it, how far out before her shoulder the hand is, how high its brow stands over her chin and its middle beside her shoulders)
  let aside = 0, askew = 0, out = 1e9, brow = -1e9, high = -1e9, any = false;
  F.forEach(({ s, around }) => {
    const sh = around.shield; if (!sh) return; any = true;
    const deg = (v: V3): number => (Math.atan2(v[1], v[0]) * 180) / Math.PI, arm = sub(s.handL, s.shoulderL);
    aside = Math.max(aside, Math.abs(deg(arm))); askew = Math.max(askew, Math.abs(deg(sh.n)), (Math.abs(Math.asin(sh.n[2])) * 180) / Math.PI); out = Math.min(out, arm[0] / (B.upperArm + B.foreArm));
    brow = Math.max(brow, sh.c[2] + CF_SHIELD.up - s.head[2]); high = Math.max(high, sh.c[2] - s.shoulderL[2]);
  });
  const a = F[m.frames - 1].around.cloth ?? [], b = F[0].around.cloth ?? [], c = F[1].around.cloth ?? [];
  let seam = 0, pace = 0;
  a.forEach((sh, i) => sh.forEach((r, j) => r.forEach((p, k) => { seam = Math.max(seam, len(sub(b[i][j][k], p))); pace = Math.max(pace, len(sub(c[i][j][k], b[i][j][k]))); })));
  console.log(`--- ${m.name}`);
  say(slide < 0.9, `the standing foot slides at most ${slide.toFixed(2)} of a dot a picture${m.stride ? ` (the floor goes ${step.toFixed(2)})` : ''}`);
  say(foot > -0.3 && foot < 0.3, `her sole's lowest point is ${foot.toFixed(2)} over the floor`);
  say(bone < 0.02, `no bone stretches (${bone.toFixed(3)})`);
  say(held < 0.01, `the haft goes through her fist (${held.toFixed(3)} off it)`);
  say(low > 1, `the iron of the flail's head is at the least ${low.toFixed(1)} over the floor`);
  say(chain < 0.05, `the chain is never longer than it is (${chain.toFixed(3)})`);
  say(near > 0, `the iron never touches her (${near.toFixed(1)} free at the least)`);
  say(through < 0, `no leg comes through the habit (${(-through).toFixed(1)} free at the least)`);
  if (m.name === 'town') say(!any, 'no shield in town');
  else {
    say(any && aside < 15 && askew < 5, `the shield arm goes at most ${aside.toFixed(1)} degrees off the way she looks, the pane is turned at most ${askew.toFixed(1)}`);
    say(out > 0.8, `the hand is ${(out * 100).toFixed(0)} of 100 of the arm's length ahead of the shoulder`);
    say(brow < 0 && high < 0, `the pane's brow stays ${(-brow).toFixed(1)} under the middle of her head, its middle ${(-high).toFixed(1)} under her shoulder`);
  }
  if (m.loop) say(seam < pace * 1.6 + 0.4, `where it goes round the cloth moves ${seam.toFixed(2)} (${pace.toFixed(2)} in the next picture)`);
}
void add; void mul;
console.log(bad ? `CLERIC CHECK: ${bad} FAILED` : 'CLERIC CHECK: ALL PASS');
