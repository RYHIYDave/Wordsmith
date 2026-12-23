## WRITTEN BY tools/crier_fight_bake.ts, never by hand (this first one has only the lengths and the paces; the bake writes the rest).
extends RefCounted
const RIM := {"shout": [Vector3.ZERO]}
const HAND := {"toll": [Vector3.ZERO]}
const BELL := {"shout": [Vector3.ZERO]}
const MOUTH := {"die": [Vector3.ZERO]}
const FPS := {"idle": 6.0, "walk": 16.0, "reel": 20.0, "setOff": 20.0, "halt": 20.0, "die": 12.0, "toll": 20.0, "tossed": 20.0, "shout": 20.0, "ears": 20.0, "beat": 20.0, "heave": 20.0, "grab": 20.0, "bare": 8.0, "stalk": 16.0, "ring": 20.0, "take": 20.0, "kick": 20.0, "stride": 18.0, "slip": 20.0, "onback": 15.0, "getup": 20.0}
const LONG := {"idle": 3, "walk": 1, "reel": 0.3, "setOff": 0.2472871273885219, "halt": 0.29379867887472483, "die": 5, "toll": 1.5, "tossed": 1.6, "shout": 2, "ears": 1.95, "beat": 1.3, "heave": 1.5, "grab": 0.6, "bare": 2, "stalk": 0.9, "ring": 1, "take": 1.1, "kick": 0.95, "stride": 0.8, "slip": 0.5, "onback": 1.2, "getup": 0.9}
