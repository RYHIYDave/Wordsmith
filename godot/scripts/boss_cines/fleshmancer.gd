## THE FLESHMANCER'S ENTRANCE (floor 5), for boss_cine.gd (BOSS INTROS, off till his yes to its film). One file per kind: the
## pattern is boss_cines/headsman.gd.
## The hero comes into his hall and the gate drops behind him. The camera goes to the Fleshmancer, close: at once his dead drag him
## down into a pit in the floor; the place glows where he will come up; he ERUPTS out of it in a pillar of the dead, the screen
## shaken, and stands up out of them, his skull-staff and his fire raised; he says his line ("Your bones will serve."), then his
## name; he comes on, from where he stood.
## His teleport as the game draws it (fleshmancer.gd "blink": "sink", 1.03 s, gone at 1.0 s; 0.4 s nowhere; "rise", 1.43 s, his
## eruption 0.67 s into it, FM2), but he comes up where he went down: his place, his facing and his fight as today. The pit and the
## eruption the game's own (perils.gd fm_pit, fm_rise), laid HARMLESS here (no blow in the eruption, and the hero far from it);
## their own sounds, and his line.
extends RefCounted

const FM := preload("res://scripts/fleshmancer.gd")

## (gone, 0.67 s into his sink's pictures, where they end on the ring of bones his rise's begin with; up again at once, no time
## nowhere, so that there is no lull; his eruption; his rise over)
const GONE := 20.0 / 30.0
const UP := GONE
const ERUPT := UP + 20.0 / 30.0
const OVER := UP + 43.0 / 30.0

const ENTRANCE := {
	"long": OVER + 1.3,
	"zoom": 2.0, "toward": 0.97, "up": 60.0, "ease": 10.0,
	## (no `both`: the hero comes in some 20 tiles from him in his hall, too far for one frame at this zoom; the camera stays on him)
	"light": {"r": 56.0, "a": 0.95, "up": 26.0, "pool": "#ff4f8a", "pool_a": 0.3, "pool_r": 44.0, "pool_from": 0.0, "pool_in": 0.3},
	"beats": [
		{"t": 0.0, "do": "clip", "clip": "sink", "face": true},
		{"t": 0.0, "do": "own", "fn": "pit"},
		{"t": 0.0, "do": "sound", "name": "boss_roar", "db": -6.0},
		{"t": 0.24, "do": "sound", "name": "slam", "db": -6.0},
		{"t": GONE, "do": "own", "fn": "rise"},
		{"t": UP, "do": "clip", "clip": "rise", "face": true},
		{"t": ERUPT, "do": "kick", "n": 7.0},
		{"t": ERUPT, "do": "hold", "secs": 0.1},
		{"t": ERUPT, "do": "sound", "name": "slam", "db": 0.0},
		{"t": ERUPT, "do": "sound", "name": "explode", "db": -4.0},
		{"t": ERUPT + 0.35, "do": "line", "secs": 2.0},
		{"t": ERUPT + 0.45, "do": "name", "secs": 3.0},
		{"t": OVER, "do": "idle"},
	],
}


## The pit his dead drag him down into (fleshmancer.gd blink, as it begins).
static func pit(c, _b: Dictionary) -> void:
	var m = c.m
	if m == null or not is_instance_valid(m) or m.mgr.perils == null:
		return
	m.mgr.perils.fm_pit(m.world)


## Gone: where he will come up marked, and his eruption there (fleshmancer.gd blink, as he is gone), in his own place, no blow in it.
static func rise(c, _b: Dictionary) -> void:
	var m = c.m
	if m == null or not is_instance_valid(m) or m.mgr.perils == null:
		return
	m.mgr.perils.fm_rise(m.world, ERUPT - GONE, 0.0, null)
