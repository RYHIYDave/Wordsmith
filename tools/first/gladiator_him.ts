// HIM, painted at a picture of a move from one of his sides: the one place where the baker and the looks ask for his painter. Bare masses until the painter is there.
import { GF_CANVAS as C, GF_SIDES } from '../../src/art/first/gladiator_bones';
import type { GfSide } from '../../src/art/first/gladiator_bones';
import { poseAt } from '../../src/art/first/gladiator_moves';
import type { Move } from '../../src/art/first/gladiator_moves';
import { camera, paint } from '../../src/art/first/gladiator_paint';
import type { Painted } from '../../src/art/first/gladiator_paint';
import { rough } from './gladiator_shapes';
export const him = (m: Move, f: number, side: GfSide): Painted => paint(rough(poseAt(m, f)), camera(GF_SIDES[side], C.ax, C.ay, C.w, C.h), { rim: '#22d0e0' });
