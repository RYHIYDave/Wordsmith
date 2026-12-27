/** A FIGURE'S BODY AND WHAT HE HOLDS, AND NOTHING ELSE: on, the painters leave out the air his blow tears, its light, its dust. For his shadow and himself in the water alone
 *  (tools/body_twins.ts, godot/scripts/body_twins.gd): light throws no shadow. Never on in a bake of the pictures themselves. `left`: something has been left out. */
export const BODY_ONLY = { on: false, left: false };
/** Whether what is about to be painted is to be left out. */
export const leftOut = (): boolean => { if (BODY_ONLY.on) BODY_ONLY.left = true; return BODY_ONLY.on; };
