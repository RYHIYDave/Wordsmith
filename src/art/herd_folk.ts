// ALL WHO LIVE ON THE WALKING HERD, by the names their files have (tools/herd_folk.ts bakes them).
import type { Folk } from './herd_folk_kit';
import { HORNET, LOUSE } from './herd_folk_small';
import { HERDER } from './herd_folk_herder';
import { CRAB } from './herd_folk_crab';
import { CALF } from './herd_folk_calf';

export const FOLK: Record<string, Folk> = { louse: LOUSE, hornet: HORNET, crab: CRAB, herder: HERDER, calf: CALF };
