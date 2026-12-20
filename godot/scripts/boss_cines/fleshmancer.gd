## THE FLESHMANCER'S ENTRANCE (floor 5), for boss_cine.gd (BOSS INTROS, off till his yes to its film). One file per kind: the
## pattern is boss_cines/headsman.gd.
## The hero comes into his hall and the gate drops behind him. The camera goes to the Fleshmancer, close: at once his dead drag him
## down into a pit in the floor; the place glows where he will come up; he ERUPTS out of it in a pillar of the dead, the screen
## shaken, and stands up out of them, his skull-staff and his fire raised; he says his line ("Your bones will serve."), then his
## name; he comes on, from where he stood.
## His teleport as the game draws it (fleshmancer.gd "blink": "sink", 1.03 s, gone at 1.0 s; 0.4 s nowhere; "rise", 1.43 s, his
## eruption 0.67 s into it, FM2), but he comes up where he went down: his place, his facing and his fight as today. The pit and the
## eruption the game's own (perils.gd fm_pit, fm_rise), laid HARMLESS here (no blow in the eruption, and the hero far from it);
## their own sounds, and his line. Swept off the floor as the entrance ends, on time or cut short (Sweep): nothing left for the fight.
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


## NOTHING LEFT BEHIND: what the entrance laid, each tagged with its own Mark, taken off the floor the moment the entrance is over, on
## time or cut short (the hero fallen, the boss struck down, the floor left): perils.gd drop, which frees their pictures too.
class Mark:
	extends RefCounted
	var dead := false


class Sweep:
	extends Node
	var cine
	var perils
	var mark
	var kinds: Array = []

	func _process(_dt: float) -> void:
		if not is_instance_valid(cine) or bool(cine._out):
			if is_instance_valid(perils):
				var was := _left()
				perils.drop(mark, kinds)
				# (for the checks: what of it was still on the floor as the entrance ended, and what is after)
				print("BOSSCINE SWEEP %s at %.2f s of %.2f: %d of its marks on the floor, %d after" % [kinds, float(cine.t) if is_instance_valid(cine) else -1.0, float(cine.long) if is_instance_valid(cine) else -1.0, was, _left()])
			queue_free()

	func _left() -> int:
		var n := 0
		for p in perils.list:
			if p.get("src") == mark and p["kind"] in kinds:
				n += 1
		return n


static func _sweep(c, P, kinds: Array) -> Mark:
	var k := Mark.new()
	var s := Sweep.new()
	s.cine = c
	s.perils = P
	s.mark = k
	s.kinds = kinds
	P.add_child(s)
	return k


## The pit his dead drag him down into (fleshmancer.gd blink, as it begins).
static func pit(c, _b: Dictionary) -> void:
	var m = c.m
	if m == null or not is_instance_valid(m) or m.mgr.perils == null:
		return
	var P = m.mgr.perils
	var mk := _sweep(c, P, ["fm_pit"])
	P.fm_pit(m.world)
	P.list.back()["src"] = mk


## Gone: where he will come up marked, and his eruption there (fleshmancer.gd blink, as he is gone), in his own place, no blow in it.
static func rise(c, _b: Dictionary) -> void:
	var m = c.m
	if m == null or not is_instance_valid(m) or m.mgr.perils == null:
		return
	var P = m.mgr.perils
	var mk := _sweep(c, P, ["fm_rise"])
	P.fm_rise(m.world, ERUPT - GONE, 0.0, null)
	# (struck already: its eruption knocks and kicks nobody; the kick, the hold and the sounds are the entrance's own beats)
	P.list.back()["done"] = true
	P.list.back()["src"] = mk
