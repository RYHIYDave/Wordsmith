## THE HOLLOW STAG'S ENTRANCE (floor 9), for boss_cine.gd (BOSS INTROS, off till his yes to its film). The pattern:
## boss_cines/headsman.gd.
## The hero comes into his clearing. The camera goes to him, close: he rears at once, high on his hind legs, antlers thrown back,
## and crashes down onto his forefeet: the ground shaken, the dust of it rolling out round him; he bellows ("HRRAAAWWNN!" or one
## of his other two), his name; he lowers his antlers and bellows again, the breath of it ringing out at the hero; the fight
## begins. His close and his bellow as the game draws them (stag.gd ACTS "stag:close": list `close`, 3.03 s, his hoofs down at
## 1.4 s; "stag:bellow": list `bellow`, 2.63 s, the roar at 0.75 s), the close begun 0.5 s into its pictures so that he is rearing
## from the first frame (its held rear shortened), the bellow 0.5 s in; his own sounds, and his line. Only his pictures: no wall of roots is raised, and
## the wood stays as it is until his fight closes it. No pool of light under him (`pool_a` 0): his clearing's pines stand
## before him, and a pool there lay on them.
extends RefCounted

## (how far into his close's pictures it is begun; when his hoofs come down, when it is over)
const FROM := 0.5
const DOWN := 1.4 - FROM
const OVER := 91.0 / 30.0 - FROM
## (how far into his bellow's pictures it is begun, and how long it then plays)
const BFROM := 0.5
const BELLOW := 79.0 / 30.0 - BFROM

const ENTRANCE := {
	"long": OVER + BELLOW + 0.2,
	"zoom": 2.0, "toward": 0.97, "up": 76.0, "ease": 10.0,
	"both": {"from": DOWN + 0.1, "to": DOWN + 1.0},
	"light": {"r": 66.0, "a": 0.95, "up": 38.0, "pool": "#ffd27a", "pool_a": 0.0, "pool_r": 48.0, "pool_from": 0.0, "pool_in": 0.3},
	"beats": [
		{"t": 0.0, "do": "clip", "clip": "close", "face": true, "from": FROM},
		{"t": 0.1, "do": "sound", "name": "boss_roar", "db": -4.0},
		{"t": DOWN, "do": "kick", "n": 8.0},
		{"t": DOWN, "do": "hold", "secs": 0.1},
		{"t": DOWN, "do": "sound", "name": "slam", "db": 0.0},
		{"t": DOWN, "do": "sound", "name": "explode", "db": -5.0},
		{"t": DOWN + 0.5, "do": "line", "secs": 2.0},
		{"t": DOWN + 0.6, "do": "name", "secs": 3.2},
		{"t": OVER, "do": "clip", "clip": "bellow", "face": true, "from": BFROM},
		{"t": OVER + 0.75 - BFROM, "do": "sound", "name": "boss_roar", "db": -2.0},
		{"t": OVER + 0.75 - BFROM, "do": "kick", "n": 4.0},
		{"t": OVER + BELLOW, "do": "idle"},
	],
}
