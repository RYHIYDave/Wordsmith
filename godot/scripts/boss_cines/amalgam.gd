## THE OSSUARY AMALGAMATION'S ENTRANCE (floor 4), for boss_cine.gd (BOSS INTROS, off till his yes to its film). One file per kind:
## the pattern is boss_cines/headsman.gd.
## The hero comes into its hall and the gate drops behind him. The camera goes to it, close: the heap of bones rears up to its full
## height, its maw glowing, holds there, and crashes down flat; the floor cracks in a ring before it and, one after another, holes
## of arms of the dead burst up out of the stone all round it and on the way between it and the hero; as they sink it says its
## line ("Join us."), then its name; it comes on.
## Its floor arms as the game draws them (amalgam.gd "floorArms": 2.83 s, the slam at 1.33 s, ARMS_HIT), begun 0.2 s into its
## pictures (already rearing as the camera comes to it); the ring and the arms the game's own (perils.gd am_ring, am_arm, with
## amalgam.gd's own numbers), laid HARMLESS here: no blow in them, and none of the holes within reach of the hero; their own
## sounds, and its line. Swept off the floor as the entrance ends, on time or cut short (Sweep): nothing of it left for the fight.
extends RefCounted

const Am := preload("res://scripts/amalgam.gd")

const FROM := 0.2
const SLAM := 40.0 / 30.0 - FROM
const OVER := 85.0 / 30.0 - FROM

const ENTRANCE := {
	"long": OVER + 1.0,
	"zoom": 2.0, "toward": 0.97, "up": 72.0, "ease": 10.0,
	## (no `both`: the hero comes in some 20 tiles from him in his hall, too far for one frame at this zoom; the camera stays on him)
	"light": {"r": 64.0, "a": 0.95, "up": 24.0, "pool": "#ff4f8a", "pool_a": 0.3, "pool_r": 56.0, "pool_from": 0.0, "pool_in": 0.3},
	"beats": [
		{"t": 0.0, "do": "clip", "clip": "floorArms", "face": true, "from": FROM},
		{"t": 0.0, "do": "sound", "name": "boss_roar", "db": -4.0},
		{"t": SLAM, "do": "own", "fn": "arms"},
		{"t": SLAM, "do": "kick", "n": 7.0},
		{"t": SLAM, "do": "hold", "secs": 0.1},
		{"t": SLAM, "do": "sound", "name": "slam", "db": 0.0},
		{"t": SLAM, "do": "sound", "name": "explode", "db": -5.0},
		{"t": SLAM + 0.5, "do": "sound", "name": "bones_death", "db": -6.0},
		{"t": SLAM + 0.6, "do": "line", "secs": 2.0},
		{"t": SLAM + 0.7, "do": "name", "secs": 3.0},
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


## (how near the hero no hole of arms comes up: well outside the reach of one, amalgam.gd ARMS "r")
const CLEAR := 1.8


## ITS WEIGHT LANDING AND THE ARMS: the ring before it where its hands came down (as amalgam.gd floorArms), and the holes of arms
## bursting up one after another, round it and on the way to the hero, none within CLEAR of him, with no blow in them.
static func arms(c, _b: Dictionary) -> void:
	var m = c.m
	if m == null or not is_instance_valid(m) or m.mgr == null or m.mgr.perils == null:
		return
	var P = m.mgr.perils
	var mk := _sweep(c, P, ["am_ring", "am_arm"])
	var f: Vector2 = m.face
	var ring: Vector2 = m.world + f * float(Am.SLAM_RING["ahead"])
	P.am_ring(ring.x, ring.y, float(Am.SLAM_RING["arms"]), Am.SLAM_RING)
	P.list.back()["src"] = mk
	var h: Vector2 = c.hero.world if is_instance_valid(c.hero) else m.world + f * 6.0
	var spots: Array[Vector2] = []
	# (round it, from in front of it round to its sides, and on the way to the hero; a fixed pattern, so the film is the game's)
	var side := Vector2(-f.y, f.x)
	var want := [f * 2.6, f * 2.2 + side * 1.6, f * 2.2 - side * 1.6, side * 2.6, -side * 2.6, f * 4.0 + side * 0.8, f * 4.2 - side * 1.2, f * 1.0 + side * 3.2]
	for v in want:
		var p: Vector2 = m.world + v
		if p.distance_to(h) < CLEAR or not m.mgr.map.open_at(floori(p.x), floori(p.y)):
			continue
		spots.append(p)
	var first: float = Am.ARMS["first"]
	var last: float = Am.ARMS["last"]
	for k in spots.size():
		var hit: float = first * 0.6 + (last - first) * 0.8 * k / maxf(1.0, spots.size() - 1.0)
		P.am_arm(spots[k].x, spots[k].y, hit, 0.0, Am.ARMS, null)
		P.list.back()["src"] = mk
