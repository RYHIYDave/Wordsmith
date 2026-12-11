// FLOORS 13 TO 16 FROM EVERY SIDE: the frames of each figure's sheet of sides (docs/mockups/facings/f13-16), painted in Node and
// written as PNGs for tools/facings_sheet_f13.py to lay out. Every figure as the game has it today (the enemies' moves on: game/
// enemy_moves.ts ENEMY_MOVES), each side truly turned (art/mob_sides.ts).
//   npx tsx tools/facings_f13_16.ts <out dir> [figure,...] [--film]
import fs from 'node:fs';
import path from 'node:path';
import type { Painted } from '../src/art/kit';
import { BOOM_GLEANER, BOOM_REAPER } from '../src/art/action_f11_field';
import { CARTER } from '../src/art/carters_moves';
import { PATIENT_MAN } from '../src/art/patients_moves';
import { GURNEY_ORDERLY } from '../src/art/action_f11_orderly';
import { BARRAGE_WARDEN } from '../src/art/action_f11_warden';
import { LUNGE_GARDENER } from '../src/art/action_f16_gardener';
import { WHISTLE_GROOM } from '../src/art/action_f16_groom';
import { JAV_PARTISAN, JAV_PARTISAN_SWORD, JAV_SWORD, JAV_SWORD_AFTER } from '../src/art/action_f16_guard';
import { PRINCESS } from '../src/art/princess_moves';
import { physicianActionMob } from '../src/art/physician_action';
import { deathOfMob, paintMob } from '../src/art/new_mobs3';
import type { Mob, SideView } from '../src/art/new_mobs3';
import { EIGHT_VIEWS, FOUR_VIEWS, roomyMob } from '../src/art/mob_sides';
import { scraperPainted, scraperLong } from '../src/art/scraper';
import { quillPainted, quillLong } from '../src/art/quill';
import { swanPainted } from '../src/art/garden_swans';

import { CENSOR2_MOVES, CENSOR2_PLAY } from '../src/art/censor2_moves';
import { CENSOR2_FPS, censorFramePainted } from '../src/art/censor2_art';
// @ts-expect-error (a tool's own module, plain JavaScript)
import { encodePng } from './png.mjs';

interface Fig {
  n: 4 | 8;
  /** A frame: `which` move at `t` seconds, from `view`. */
  paint(which: string, t: number, view: SideView): Painted;
  /** The moment mid-attack (its wind-up held, the blow about to land). */
  attackAt: number;
  attack: string;
  /** How long its attack lasts; its stand's round. */
  attackLong: number;
  standLong: number;
  /** Its moves for the film: name, how long. */
  moves?: [string, number][];
}

const endOf = (mob: Mob, which: string): number => {
  const mv = which === 'attack' ? mob.attack : which === 'stand' ? mob.stand : which === 'walk' ? mob.walk : mob.more?.[which];
  const k = mv?.motion.keys ?? [];
  return mv?.period ?? (k.length ? k[k.length - 1].at : 1);
};
function mobFig(mob0: Mob, n: 4 | 8): Fig {
  const mob = roomyMob(mob0);
  return {
    n,
    paint: (which, t, view) => (which === 'dying' ? deathOfMob(mob, Math.min(1, t / mob.dieTime), view) : paintMob(mob, which, t, view)),
    attack: 'attack',
    attackAt: Math.max(0, mob.hit - 0.12),
    attackLong: endOf(mob, 'attack'),
    standLong: mob.idleFrames / mob.idleFps,
    moves: Object.keys(mob.more ?? {}).map((k) => [k, endOf(mob, k)] as [string, number]),
  };
}

const FIGS: Record<string, () => Fig> = {
  fieldhand: () => mobFig(BOOM_REAPER, 4),
  fieldhand_1: () => mobFig(BOOM_GLEANER, 4),
  carter: () => mobFig(CARTER, 4),
  patient: () => mobFig(PATIENT_MAN, 4),
  orderly: () => mobFig(GURNEY_ORDERLY, 4),
  bookwarden: () => mobFig(BARRAGE_WARDEN, 4),
  gardener: () => mobFig(LUNGE_GARDENER, 4),
  groom: () => mobFig(WHISTLE_GROOM, 4),
  pguard: () => mobFig(JAV_PARTISAN, 4),
  pguard_1: () => mobFig(JAV_SWORD, 4),
  pguard_2: () => mobFig(JAV_PARTISAN_SWORD, 4),
  pguard_3: () => mobFig(JAV_SWORD_AFTER, 4),
  swan: () => ({ n: 4, paint: (w, t, v) => swanPainted(w, t, v), attack: 'attack', attackAt: 7 / 30, attackLong: 0.7, standLong: 2 }),
  princess: () => mobFig(PRINCESS, 8),
  physician: () => mobFig(physicianActionMob(), 8),
  scraper: () => ({
    n: 8,
    paint: (w, t, v) => scraperPainted(w, t, v),
    attack: 'attack',
    attackAt: 6 / 30,
    attackLong: scraperLong('attack'),
    standLong: scraperLong('stand'),
    moves: [['scour', scraperLong('scour')], ['rush', scraperLong('rush')]],
  }),
  quill: () => ({
    n: 8,
    paint: (w, t, v) => quillPainted(w, t, v),
    attack: 'attack',
    attackAt: 0.3,
    attackLong: quillLong('attack'),
    standLong: quillLong('stand'),
  }),
  censor: () => {
    const view = (v: SideView): SideView => (v === 'back' ? 'rear' as SideView : v);
    return {
      n: 8,
      paint: (w, t, v) => {
        if (w === 'stand') return censorFramePainted(view(v) as never, 'still', Math.round(t * CENSOR2_PLAY.idle.fps) % CENSOR2_PLAY.idle.frames);
        return censorFramePainted(view(v) as never, w as never, Math.round(t * CENSOR2_FPS));
      },
      attack: 'slash',
      attackAt: Math.max(0, CENSOR2_MOVES.slash.beats[0].at - 0.1),
      attackLong: CENSOR2_MOVES.slash.long,
      standLong: CENSOR2_PLAY.idle.frames / CENSOR2_PLAY.idle.fps,
    };
  },
};

function write(file: string, p: Painted): void {
  const px = p.px;
  fs.writeFileSync(file, encodePng(px.w, px.h, Buffer.from(px.d.buffer, px.d.byteOffset, px.d.byteLength)));
}

const out = path.resolve(process.argv[2] ?? 'shots/facings');
const want = (process.argv[3] && !process.argv[3].startsWith('--') ? process.argv[3].split(',') : Object.keys(FIGS)).filter(Boolean);
const film = process.argv.includes('--film');
for (const name of want) {
  const fig = FIGS[name]();
  const views = fig.n === 8 ? EIGHT_VIEWS : FOUR_VIEWS;
  const dir = path.join(out, name);
  fs.mkdirSync(dir, { recursive: true });
  const meta: Record<string, unknown> = { n: fig.n, views };
  views.forEach((v, i) => {
    write(path.join(dir, `s${i}_stand.png`), fig.paint('stand', 0, v));
    write(path.join(dir, `s${i}_attack.png`), fig.paint(fig.attack, fig.attackAt, v));
  });
  if (film) {
    // THE TURN-AROUND: standing, turning through all eight (a side every 0.5 s, its stand going on), then the attack from three.
    const frames: string[] = [];
    let k = 0;
    const fd = path.join(dir, 'film');
    fs.mkdirSync(fd, { recursive: true });
    const one = (p: Painted): void => {
      const f = path.join(fd, `f${String(k++).padStart(4, '0')}.png`);
      write(f, p);
      frames.push(f);
    };
    const ORDER = [0, 2, 3, 4, 5, 6, 1, 7, 0];
    for (let j = 0; j < ORDER.length; j++) for (let i = 0; i < 12; i++) one(fig.paint('stand', ((j * 12 + i) / 30) % fig.standLong, views[ORDER[j]]));
    for (const s of [0, 3, 1]) {
      const n = Math.round(fig.attackLong * 30);
      for (let i = 0; i <= n; i++) one(fig.paint(fig.attack, i / 30, views[s]));
    }
    meta.film = frames.length;
  }
  fs.writeFileSync(path.join(dir, 'meta.json'), JSON.stringify(meta));
  console.log(`${name}: ${fig.n} sides${film ? ', film' : ''}`);
}
