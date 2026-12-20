## THE CHAINED ONE'S ENTRANCE (floor 3), for boss_cine.gd (BOSS INTROS, off till his yes to its film). One file per kind: the pattern
## is boss_cines/headsman.gd.
## The hero comes into his hall and the gate drops behind him. The camera goes to him, close: he roars and flings his arms wide,
## his chains swinging out; he spins, the chains whirling round him in a wide ring; his fists go up over his head and come down
## on the floor, a ring of force going out over it, the screen shaken; crouched over the cracked stone he bellows his line
## ("HRRRNNGH!"), then his name; he comes on.
## His chain whirl as the game draws it (chained.gd "whirl": 3.43 s, its slam at 2.8 s, WHIRL_HIT), played once through, begun
## 0.3 s into its pictures (his arms already going out as the camera comes to him); the ring the game's own (perils.gd co_ring,
## drawn only: it strikes nobody), as wide as his whirl's (chained.gd RING "whirl"); his own roar and the game's sounds, and his line.
extends RefCounted

const FROM := 0.3
const SLAM := 84.0 / 30.0 - FROM
const OVER := 103.0 / 30.0 - FROM

const ENTRANCE := {
	"long": OVER + 1.0,
	"zoom": 2.0, "toward": 0.97, "up": 72.0, "ease": 10.0,
	## (no `both`: the hero comes in some 20 tiles from him in his hall, too far for one frame at this zoom; the camera stays on him)
	"light": {"r": 64.0, "a": 0.95, "up": 36.0, "pool": "#ff4f8a", "pool_a": 0.3, "pool_r": 52.0, "pool_from": 0.0, "pool_in": 0.3},
	"beats": [
		{"t": 0.0, "do": "clip", "clip": "whirl", "face": true, "from": FROM},
		{"t": 0.0, "do": "own", "fn": "roar"},
		{"t": 1.0, "do": "sound", "name": "swing", "db": -3.0},
		{"t": 1.5, "do": "sound", "name": "swing", "db": -3.0},
		{"t": 2.0, "do": "sound", "name": "swing", "db": -2.0},
		{"t": SLAM, "do": "own", "fn": "ring"},
		{"t": SLAM, "do": "kick", "n": 8.0},
		{"t": SLAM, "do": "hold", "secs": 0.1},
		{"t": SLAM, "do": "sound", "name": "slam", "db": 0.0},
		{"t": SLAM, "do": "sound", "name": "explode", "db": -4.0},
		{"t": SLAM + 0.3, "do": "line", "secs": 1.9},
		{"t": SLAM + 0.4, "do": "name", "secs": 3.0},
		{"t": OVER, "do": "idle"},
	],
}


## His own roar (chained.gd, as a chain of his breaks: the game's boss roar where his own is not there).
static func roar(c, _b: Dictionary) -> void:
	var m = c.m
	if m == null or not is_instance_valid(m):
		return
	m.mgr.sfx.play_new("chained_roar", linear_to_db(0.9), "boss_roar", linear_to_db(0.9))


## NOTHING LEFT BEHIND: what the entrance laid, tagged with its own Mark, taken off the floor the moment the entrance is over, on time
## or cut short (the hero fallen, the boss struck down, the floor left): perils.gd drop, which frees its pictures too.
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


## The ring of his whirl's slam going out round him (drawn only: perils.gd co_ring strikes nobody; 1.6 s, gone before his fight;
## swept off at its end whatever).
static func ring(c, _b: Dictionary) -> void:
	var m = c.m
	if m == null or not is_instance_valid(m) or m.mgr.perils == null:
		return
	var P = m.mgr.perils
	var mk := Mark.new()
	var sw := Sweep.new()
	sw.cine = c
	sw.perils = P
	sw.mark = mk
	sw.kinds = ["co_ring"]
	P.add_child(sw)
	P.co_ring(m.world.x, m.world.y, 3.5)
	P.list.back()["src"] = mk
