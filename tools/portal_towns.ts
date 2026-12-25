// WHERE THE PORTAL STANDS, for the tools that bake it and look at it (godot_portal.ts, portal_look.ts): each town laid without it and with it.
import fs from 'node:fs';
import { jointsAt, layTown } from '../src/art/town_anew';
import * as P from '../src/art/portal_anew';
import { chalk, setPortal } from '../src/art/town_things';
import * as A from '../src/art/solid/world';

export type Town = { at: P.At; box: [number, number, number, number]; line: boolean; beam: () => number; lay: (on: boolean) => void };
const read = (n: string): any => JSON.parse(fs.readFileSync(`godot/assets/${n}/layout.json`, 'utf8'));
export const TOWNS: Record<string, Town> = {
  hall: {
    at: P.HALL, box: [-260, -20, 620, 640], line: true, beam: () => P.beamOf(P.HALL),
    lay: (on) => {
      P.setChalk(chalk); setPortal(on ? P.hallThings : null);
      if (on) P.layLine(10.3, 12, 13.75, 7.02, jointsAt);
      const laid = layTown(read('town'));
      // (the wheel's own shadow, whichever way it is turned)
      if (on) A.stood(P.gather(() => P.shadow(P.HALL)));
      void laid;
    },
  },
};
