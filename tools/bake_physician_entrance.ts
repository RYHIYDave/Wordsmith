// THE PHYSICIAN'S ENTRANCE, BAKED FOR GODOT (src/art/physician_scene.ts, physician_theatre.ts, physician_eye.ts; played by
// godot/scripts/boss_cines/physician.gd): figures of their own beside his fight's, none of whose files is opened.
//   npx tsx tools/bake_physician_entrance.ts [him|house|eye]     (all three without a name; run again, the same bytes)
// Makes godot/assets/monsters/physician_entrance (him), _house (his audience, their benches, rails and lamps: kept through his fight), _eye
// (the great moment and the ring: let go of as his fight begins) and godot/scripts/physician_entrance_times.gd. Then: godot --headless --path
// godot --import
import { writeFileSync } from 'node:fs';
import { Sheets } from './entrance_sheets';
import * as E from '../src/art/physician_eye';
import * as N from '../src/art/physician_scene';
import * as H from '../src/art/physician_theatre';
import { physicianActionMob, PH_ACT_CANVAS } from '../src/art/physician_action';
import { sideOf } from '../src/art/physician_entrance';
import { paintMobOn } from '../src/art/new_mobs3';

declare const process: { argv: string[] };
const only = process.argv[2];
const run = <T>(n: number, f: (i: number) => T): T[] => Array.from({ length: n }, (_, i) => f(i));

if (!only || only === 'him') {
  const all = new Sheets();
  const lists = N.LISTS.map(({ name, fps, long }): [string, number, number[]] => {
    const fr = run(Math.max(1, Math.round(long * fps)), (i) => {
      const p = N.paintHim(name, i / fps);
      return all.add(p.px, PH_ACT_CANVAS.ax, PH_ACT_CANVAS.ay, p.lights);
    });
    return [name, fps, fr];
  });
  // (his last picture is the first of his fight's own stand, painted as his fight has it)
  const s = paintMobOn(physicianActionMob(), 'stand', 0, sideOf());
  lists[lists.length - 1][2].push(all.add(s.px, PH_ACT_CANVAS.ax, PH_ACT_CANVAS.ay, s.lights));
  all.write('physician_entrance', lists);
}

if (!only || only === 'house') {
  const all = new Sheets();
  const sit = (s: H.Seat, say: H.Sat): number => all.add(H.paintSitter(s, say), H.SIT.ax, H.SIT.ay);
  const pics = {
    // (each patient: bowed, two of a nod, the head jerked up out of it; up, the head five ways round from the picture's left; clapping: the hands apart, half way, together)
    seats: H.SEATS.map((s) => ({
      at: H.SEAT_AT[H.SEATS.indexOf(s)],
      tier: s.tier,
      bow: [0, -0.14, -0.26, 0.3].map((up) => sit(s, { up, yaw: 0 })),
      up: [-52, -26, 0, 26, 52].map((yaw) => sit(s, { up: 1, yaw })),
      clap: [1, 0.45, 0].map((clap) => sit(s, { up: 1, yaw: 14, clap })),
    })),
    bench: run(3, (t) => all.add(H.paintTier(t, 'bench'), H.AUD.ax, H.AUD.ay)),
    rail: run(3, (t) => all.add(H.paintTier(t, 'rail'), H.AUD.ax, H.AUD.ay)),
    lamp: [false, true].map((lit) => all.add(H.paintLamp(lit), H.LAMP.ax, H.LAMP.ay)),
    lamps: H.LAMP_AT,
  };
  all.write('physician_entrance_house', [], { pics });
}

if (!only || only === 'eye') {
  const all = new Sheets();
  const R = E.GLASS_AT.r;
  // (30 a second; the same picture is laid once)
  const eye = run(Math.round(N.EYES * 30), (i) => all.add(E.paintEye(N.eyeAt(i / 30)), R, R));
  const pics = {
    eye,
    face: [all.add(E.paintFace(), E.EYE_W / 2, E.EYE_H / 2)],
    through: [all.add(E.paintThrough(), E.EYE_W / 2, E.EYE_H / 2)],
    boards: [all.add(E.paintBoards(), E.BOARDS.w / 2, E.BOARDS.h / 2)],
    glass: [E.GLASS_AT.x - E.EYE_W / 2, E.GLASS_AT.y - E.EYE_H / 2],
  };
  all.write('physician_entrance_eye', [], { pics });
}

const T: [string, number, string][] = [
  ['LOOK', N.LOOK, 'the last of the wiping, close'], ['STOPS', N.STOPS, 'in it: the cloth stops'], ['KNOCK', N.KNOCK, 'from the cane hauled up to the knock'],
  ['LEAN', N.LEAN, 'he comes in at us'], ['EYES', N.EYES, 'the eye'], ['FOUND', N.FOUND, 'in it: it finds us'], ['FOLD', N.FOLD, "the lens away, the cane up, his fight's own stand"],
  ['SNAP', N.SNAP, 'in it: the lens shuts'], ['BLADE', N.BLADE, 'in it: the cane is up'],
];
writeFileSync('godot/scripts/physician_entrance_times.gd', `## WRITTEN BY tools/bake_physician_entrance.ts, never by hand: how long each part of the Physician's entrance is as drawn, seconds
## (src/art/physician_scene.ts).
extends RefCounted

${T.map(([n, v, w]) => `## ${w}\nconst ${n} := ${v.toFixed(4)}`).join('\n')}
`);
