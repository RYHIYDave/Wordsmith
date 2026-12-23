## WRITTEN BY tools/bake_prince_entrance.ts, never by hand: the times of the Prince's entrance as drawn: from the clock's stroke, then from when the
## mask has closed over us (src/art/prince_scene.ts, prince_mask.ts).
extends RefCounted

## one round of the waltz, four steps
const ROUND := 2.0000
## his hand into his coat
const REACH := 0.9500
## he begins to bow
const BOW := 1.2000
## the bow, held
const HELD := 1.7500
## the mask leaves his hand
const LETGO := 2.8600
## through its eyes: his blade before his face
const SALUTE := 0.8600
## he lunges
const GO := 1.6000
## the point at our eye
const HIT := 1.7400
## (how tall the mask in the air stands on the screen, dots, picture by picture; and how tall it is ever painted)
const TALL := [22, 23, 26, 32, 40, 52, 66, 83, 112, 144, 168, 191, 213, 237, 266, 299, 336, 379, 436, 543, 705, 800]
const PAINTED := 300
## (when each picture of what is seen through it comes)
const SEEN_AT := [0.200, 0.267, 0.333, 0.400, 0.467, 0.533, 0.600, 0.667, 0.733, 0.800, 0.867, 0.933, 1.000, 1.067, 1.133, 1.200, 1.267, 1.333, 1.400, 1.420, 1.453, 1.487, 1.520, 1.553, 1.587, 1.620, 1.653, 1.687, 1.720]
