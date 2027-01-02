// THE FORCE CARDS OF HIS BORROWED ARMS, the body alone (docs/art/ATTACK_STANDARD.md 4.3, 4.4), and how far what strikes goes in the pictures of each blow.
//   npx tsx tools/first/gladiator_borrowed_force.ts [trident|chain|net ...]      (into docs/art/attacks/gladiator_borrowed/<blow>; told in short)
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { REST, poseAt } from '../../src/art/first/gladiator_moves';
import { GF_BODY as BUILD, gfPosed as posed } from '../../src/art/first/gladiator_bones';
import type { GfPosed } from '../../src/art/first/gladiator_bones';
import { stage } from '../../src/art/skin';
import { add, len, mul, sub } from '../../src/art/skeleton';
import type { V3 } from '../../src/art/skeleton';
import { turnedStage } from '../../src/art/warrior_up';
import { BORROWED } from './gladiator_borrowed_him';
const st = turnedStage(stage('front', 0, 0), 45), r2 = (v: number): number => Math.round(v * 100) / 100, at = (p: V3): [number, number] => { const [x, y] = st.at(p); return [r2(x / 2), r2(y / 2)]; };
const s0 = posed(REST).s, H = r2(Math.max(...[s0.heelL, s0.heelR, s0.toeL, s0.toeR].map((p) => at([p[0], p[1], 0])[1])) - at([s0.head[0], s0.head[1], s0.head[2] + BUILD.headR[2]])[1]);
const tri = (p: GfPosed): V3 => { const t = p.arena?.find((a) => a.what === 'trident'); return t?.what === 'trident' ? add(t.at, mul(t.way, 53)) : p.s.handR; }, ball = (p: GfPosed): V3 => { const t = p.arena?.find((a) => a.what === 'chain' && !a.tail); return t?.what === 'chain' ? t.line[t.line.length - 1] : p.s.handR; }, net = (p: GfPosed): V3 => { const t = p.arena?.find((a) => a.what === 'net'); if (t?.what !== 'net') return p.s.handL; const q = [0, 1, 2, 3].map((i) => t.of(1, i * 1.5708)); return mul(q.reduce((a, b) => add(a, b)), 0.25); }, sword = (p: GfPosed): V3 => p.swords[0].tip;
const HITS = [8, 38, 68, 98], NEW = (kind: string): object => ({ kind, whose: 'hero' });
// (each: what strikes, its class; a thing that stays in or round them is no swing that carries on)
const WHAT: Record<string, readonly (readonly [(p: GfPosed) => V3, string, object?])[]> = { trident: [[tri, 'NEW', NEW('thrust')], [tri, 'NEW', NEW('thrust')], [tri, 'QUICK'], [tri, 'NEW', NEW('thrust')]], chain: [[ball, 'NEW', NEW('whip')], [ball, 'NEW', NEW('whip')], [ball, 'NEW', NEW('whip')], [ball, 'NEW', NEW('whip')]], net: [[net, 'NEW', NEW('whip')], [sword, 'NEW', NEW('thrust')], [net, 'NEW', NEW('whip')], [net, 'NEW', NEW('throw')]] };
for (const w of process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(WHAT)) HITS.forEach((h, i) => {
  const m = BORROWED[`${w}_chain`], [part, cls, more] = WHAT[w][i], from = i ? HITS[i - 1] + 10 : 0, to = i < 3 ? HITS[i + 1] - 8 : m.n, weapon: number[][] = [], chest: number[][] = [], tip: V3[] = [];
  for (let f = from; f <= to; f++) { const p = poseAt(m, f); tip.push(part(p)); weapon.push(at(part(p))); chest.push(at(mul(add(p.s.ribs, p.s.neck), 0.5))); }
  const hit = h - from, d = `docs/art/attacks/gladiator_borrowed/${w}${i + 1}`; fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(`${d}/force.json`, JSON.stringify({ move: `the Gladiator with the crowd's ${w}, blow ${i + 1}`, class: cls, made: 'new', view: 'facing the right of the screen, due east (his side `side`)', points: 'from the sculpt: tools/first/gladiator_borrowed_force.ts', H, struckH: 35, gameHitFrame: hit, beats: { start: 0, contact: hit, end: weapon.length - 1 }, endsOn: 'through', weapon, chest, target: [weapon[hit][0], r2(Math.max(-35, Math.min(0, weapon[hit][1])))], ...(more ?? {}) }));
  let said = ''; try { said = execFileSync('node', ['tools/force_card.mjs', '--body', `${d}/force.json`], { encoding: 'utf8' }); } catch (e) { said = `${(e as { stdout: string }).stdout}`; }
  fs.writeFileSync(`${d}/CARD.txt`, said);
  const steps = tip.slice(1).map((q, j) => len(sub(q, tip[j])) / BUILD.tall), row = (re: RegExp): string => (said.split('\n').find((l) => re.test(l)) ?? '').replace(/\s+/g, ' ').slice(0, 110), bad = said.split('\n').filter((l) => /\bFAIL\b|UNDER|AT THE/.test(l)).map((l) => l.replace(/\s+/g, ' ').slice(0, 120));
  console.log(`${w}${i + 1}: steps round the blow (of his height) ${steps.slice(hit - 4, hit + 4).map((v) => v.toFixed(2)).join(' ')} | ${row(/strike's path/)} | ${row(/fastest step /)} | ${row(/body goes/)}\n   ${bad.slice(-6).join('\n   ') || 'PASS'}`);
});
