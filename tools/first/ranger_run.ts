// HIS RUN, eight pictures of a round from the sides asked for:      npx tsx tools/first/ranger_run.ts <out.png> [sides] [times] [bare] [town]
import { Dress, paintRanger } from '../../src/art/first/ranger';
import { bareRanger } from '../../src/art/first/ranger_bare';
import { RF_BODY, rfCam } from '../../src/art/first/ranger_bones';
import type { RfSide } from '../../src/art/first/ranger_bones';
import { paint } from '../../src/art/first/ranger_paint';
import { RF_RUN, RF_RUN_BEAT, runAt, runWind } from '../../src/art/first/ranger_stand';
import { solve } from '../../src/art/skeleton';
import { FLOORS, black, sheet } from './ranger_sheet';
const [out = 'run.png', sides = 'frontL,side', times = '3', how = '', town = '', count = '8'] = process.argv.slice(2);
const N = Number(count), T = 0.52, DT = 1 / 240, list = sides.split(',') as RfSide[], tn = town === 'town';
const at = (i: number): { s: ReturnType<typeof solve>; q: ReturnType<typeof runAt>; dress: ReturnType<Dress['still']> | null } => ({ s: solve(RF_BODY, runAt(i / N, tn)), q: runAt(i / N, tn), dress: null });
const moments = Array.from({ length: N }, (_, i) => at(i));
if (!how) { const d = new Dress(moments[0].s, runWind(0), 0, RF_RUN_BEAT); let t = 0; for (let i = 0; i < Math.round((3 * T) / DT); i++, t += DT) d.step(solve(RF_BODY, runAt(t / T, tn)), runWind(t / T), DT); for (let k = 0; k < N; k++) { const upto = 3 * T + (k / N) * T; for (; t < upto - 1e-9; t += DT) d.step(solve(RF_BODY, runAt(t / T, tn)), runWind(t / T), DT); moments[k].dress = d.still(); } }
// (how far each foot on the floor slides against the floor, and how low his soles go)
for (const S of ['L', 'R'] as const) { let low = 9, worst = 0, was: number | null = null; for (let i = 0; i <= 96; i++) { const p = i / 96, s = solve(RF_BODY, runAt(p, tn)), toe = S === 'L' ? s.toeL : s.toeR, heel = S === 'L' ? s.heelL : s.heelR; low = Math.min(low, toe[2], heel[2]); const x = toe[0] + p * RF_RUN.stride, on = toe[2] < 0.4; if (on && was !== null) worst = Math.max(worst, Math.abs(x - was)); was = on ? x : null; } console.log(S, 'lowest', low.toFixed(2), 'slides a step of', worst.toFixed(2)); }
sheet(out, list.map((side) => moments.map((m) => { const px = how ? paint(bareRanger(m.s, m.q, { arrow: false }), rfCam(side), { rim: null }).px : paintRanger(m.s, m.q, side, { ...(m.dress as object), arrow: false }).drawn.px; return { px: how === 'black' ? black(px) : px, floor: FLOORS[how === 'black' ? 'pale' : 'grey'] }; })), Number(times));
