## THE HEADSMAN'S ENTRANCE (floor 2), for boss_cine.gd (BOSS INTROS, off till his yes to its film). The pattern for every boss: one
## file per kind, named for it, holding `ENTRANCE` (what boss_cine.gd's header says it may hold) and, if its beats need one, static
## functions of its own for `"do": "own"` beats. The owner, of this entrance's film, asked whether it is the kind he wants for every
## boss, 20 Dec 2026: “Yeah it's good”.
## The hero comes into the yard and the gate drops behind him. The camera goes to the executioner, close: he gathers and springs at
## once, vaulting over the yard's low wall on his axe, and brings it down on the flags between them, the yard shaken; as he lands
## and rises over the cracked stone he names what he wants ("Kneel."), then his name; he swings the axe round low before him; he
## comes on. His vault and his swing as the game draws them (headsman.gd ACTS "vault": 2.5 s, the slam at 1.44 s, VAULT, SHIFT;
## "lunge", list `attack`, 1.53 s), begun 0.6 s into the vault's pictures so that he is off the floor by about a third of a
## second (the end of its gather shown while the camera comes to him); their own sounds, and his line.
extends RefCounted

## (how far into his vault's pictures it is begun; and so when its slam falls, and when it is over)
const FROM := 0.6
const SLAM := 1.44 - FROM
const OVER := 2.5 - FROM

const ENTRANCE := {
	"long": OVER + 1.53 + 0.37,
	"zoom": 2.0, "toward": 0.97, "up": 34.0, "ease": 10.0,
	"follow": {"from": 0.25, "to": 0.75, "fwd": 3.061862178478973, "left": 0.0},
	"both": {"from": 0.35, "to": SLAM},
	## (the pool under him only once he is over the wall, never laid on its face)
	"light": {"r": 52.0, "a": 0.95, "up": 30.0, "pool": "#ffd27a", "pool_a": 0.35, "pool_r": 46.0, "pool_from": 0.75, "pool_in": 0.2},
	"beats": [
		{"t": 0.0, "do": "clip", "clip": "vault", "face": true, "from": FROM},
		{"t": 0.0, "do": "sound", "name": "boss_roar", "db": -6.0},
		{"t": SLAM, "do": "slam", "fwd": 6.121, "left": -0.102},
		{"t": SLAM, "do": "kick", "n": 7.0},
		{"t": SLAM, "do": "hold", "secs": 0.1},
		{"t": SLAM, "do": "sound", "name": "slam", "db": 0.0},
		{"t": SLAM, "do": "sound", "name": "explode", "db": -4.0},
		{"t": OVER - 0.6, "do": "line", "secs": 2.0},
		{"t": OVER - 0.5, "do": "name", "secs": 3.4},
		{"t": OVER, "do": "move", "fwd": 3.061862178478973, "left": 0.0},
		{"t": OVER, "do": "clip", "clip": "attack", "face": true},
		{"t": OVER, "do": "sound", "name": "swing", "db": -2.0},
		{"t": OVER + 1.53, "do": "idle"},
	],
}
