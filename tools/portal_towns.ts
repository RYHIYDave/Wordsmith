// WHERE THE PORTAL STANDS, for the tools that bake it and look at it (godot_portal.ts, portal_look.ts): each town laid without it and with it.
import fs from 'node:fs';
import { jointsAt, layTown } from '../src/art/town_anew';
import { flagJoints, layCamp } from '../src/art/camp_anew';
import { layRim, setBare } from '../src/art/rim_anew';
import * as P from '../src/art/portal_anew';
import { chalk, setPortal } from '../src/art/town_things';
import * as A from '../src/art/solid/world';

export type Town = { at: P.At; box: [number, number, number, number]; line: boolean; /** (cut into slices a tile wide from here on: he can walk round it) */ from?: number; /** (whether it stands on its two wagon wheels) */ rolls: boolean; beam: () => number; lay: (on: boolean) => void };
const read = (n: string): any => JSON.parse(fs.readFileSync(`godot/assets/${n}/layout.json`, 'utf8'));
export const TOWNS: Record<string, Town> = {
  hall: {
    at: P.HALL, box: [-260, -20, 620, 640], line: true, rolls: true, beam: () => P.beamOf(P.HALL),
    lay: (on) => {
      P.setRoundIt(null); P.setChalk(chalk); setPortal(on ? P.hallThings : null);
      if (on) P.layLine(10.3, 12, 13.75, 7.02, jointsAt);
      const laid = layTown(read('town'));
      // (the wheel's own shadow, whichever way it is turned)
      if (on) A.stood(P.gather(() => P.shadow(P.HALL)));
      void laid;
    },
  },
  // (the camp: between the tents and the fire, where it is the first thing one sees as one comes in at the gate)
  camp: {
    at: P.CAMP, from: 17, box: [-420, 420, 620, 960], line: true, rolls: true, beam: () => P.beamOf(P.CAMP),
    lay: (on) => { P.setRoundIt(on ? { from: 17, y: P.CAMP.y } : null); P.setChalk(chalk); setPortal(on ? P.campThings : null); if (on) P.layLine(21.5 - 0.28, flagJoints(25.95).top, 20.45, 20.05, flagJoints); layCamp(read('campclear')); if (on) A.stood(P.gather(() => P.shadow(P.CAMP))); },
  },
  // (the Rim: where the free gate stood, hung over the deck's edge)
  rim: {
    at: P.RIM_AT, box: [-230, -70, 420, 420], line: false, rolls: false, beam: () => P.beamOf(P.RIM_AT),
    lay: (on) => { P.setRoundIt(null); P.setChalk(chalk); setPortal(on ? P.rimThings : null); setBare(on ? P.taken : () => false); layRim(read('rim')); if (on) A.stood(P.gather(() => P.shadow(P.RIM_AT))); },
  },
};
