## FLOOR 10'S WALKWAY MOUTHS, CHECKED (`--only=f10mouths --shots=<dir>`; act1/f10_walkways.gd). His words, 11 Dec 2026, 07:02: “Fix
## the walkways in level 10.  Too janky and too narrow, hard to navigate.  And they look bad.”
## On each of floor 10's layings (`--f10layings=floor10v3,floor10v3_n1`, else all four), the monsters taken off, at BOTH ENDS of every
## walkway: he stands where the walkway's line runs into the island and a thumb holds the stick into the walkway, straight along it
## and 15 and 30 degrees to either side, for 3 s; each step his own (hero.gd _slide: the floor's slide, the walkway's guide), at the
## game's pace, 1/30 s at a time; and the two places the launch audit's autopilot was held at (floor10v3_n3 by the dead tree,
## floor10v3_n4 by the corner post), pushed the same five ways. WRONG where he gets less than 2 tiles along the walkway. A line a push that is WRONG, a line a
## laying, then the sum: F10MOUTHS.
extends RefCounted

const ANGLES := [0.0, 15.0, -15.0, 30.0, -30.0]
const PACE := 4.6
const DT := 1.0 / 30.0
const STEPS := 90
const MIN_ALONG := 2.0
## (the launch audit's two places, 13 Dec 2026: laying, where he stood, the way along the walkway)
const HELD := [["floor10v3_n3", Vector2(31.45, 271.74), Vector2(-1, 0)], ["floor10v3_n4", Vector2(74.62, 230.26), Vector2(1, 0)]]

var M
var h
var n := 0
var bad := 0


func run(main, hero, _dir: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	M.loot.taught = true
	M.visit_roll = false
	var layings: Array = ["floor10v3", "floor10v3_n1", "floor10v3_n3", "floor10v3_n4"]
	if M._arg("f10layings") != "":
		layings = Array(M._arg("f10layings").split(","))
	var NF = preload("res://scripts/new_floor.gd")
	for laying in layings:
		NF.on = laying != "floor10v3"
		if NF.on:
			M.visit_keep = {"place": "floor10", "seed": 1, "layout": laying}
		await M.go_to("floor10", "start")
		await M._wait(1.0)
		for m in M._monsters.list.duplicate():
			if is_instance_valid(m) and not m.boss:
				m.visible = false
				m.queue_free()
				M._monsters.list.erase(m)
		var W = M.map.walkways
		if W == null:
			print("F10MOUTHS %s: WRONG, the walkways are not laid" % laying)
			n += 1
			bad += 1
			continue
		var wrong_here := 0
		for k in W.walks.size():
			var pts: PackedVector2Array = W.walks[k]["pts"]
			for end in [0, 1]:
				var p0: Vector2 = pts[0] if end == 0 else pts[pts.size() - 1]
				# (the way into the walkway: toward its line 3 tiles in)
				var into: Vector2 = _ahead(pts, end, 3.0) - p0
				if into.length() < 0.01:
					continue
				into = into.normalized()
				# (where he stands: the line's end, or the first place on it where a body fits, toward the walkway)
				var start := p0
				var tries := 0
				while not M.map.fits(start.x, start.y, h.RADIUS) and tries < 40:
					start += into * 0.1
					tries += 1
				if tries >= 40:
					continue
				for deg in ANGLES:
					n += 1
					var way: Vector2 = into.rotated(deg_to_rad(deg))
					h.world = start
					for i in STEPS:
						h._slide(way * PACE * DT)
					var along: float = (h.world - start).dot(into)
					if along < MIN_ALONG:
						bad += 1
						wrong_here += 1
						print("F10MOUTHS WRONG %s walkway %d, %s end, from (%.2f, %.2f), pushed %+d deg: %.2f tiles along in 3 s, held at (%.2f, %.2f)" % [laying, k, "first" if end == 0 else "last", start.x, start.y, int(deg), along, h.world.x, h.world.y])
		for e in HELD:
			if e[0] != laying:
				continue
			for deg in ANGLES:
				n += 1
				var way2: Vector2 = (e[2] as Vector2).rotated(deg_to_rad(deg))
				h.world = e[1]
				for i in STEPS:
					h._slide(way2 * PACE * DT)
				var along2: float = (h.world - e[1]).dot(e[2])
				if along2 < MIN_ALONG:
					bad += 1
					wrong_here += 1
				print("F10MOUTHS %s %s the audit's place (%.2f, %.2f), pushed %+d deg: %.2f tiles along in 3 s" % ["WRONG" if along2 < MIN_ALONG else "OK", laying, e[1].x, e[1].y, int(deg), along2])
		print("F10MOUTHS %s: %d walkways, %d pushes wrong" % [laying, W.walks.size(), wrong_here])
	print("F10MOUTHS: %d checks, %d wrong" % [n, bad])


## The point `d` tiles into walkway `pts` along its line, from its first end (end 0) or its last (end 1).
func _ahead(pts: PackedVector2Array, end: int, d: float) -> Vector2:
	var seq: Array = Array(pts) if end == 0 else Array(pts).duplicate()
	if end == 1:
		seq.reverse()
	var left := d
	for i in seq.size() - 1:
		var a: Vector2 = seq[i]
		var b: Vector2 = seq[i + 1]
		var l := a.distance_to(b)
		if l >= left:
			return a + (b - a) * (left / l)
		left -= l
	return seq[seq.size() - 1]
