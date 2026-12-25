## ROOM TO FIGHT: EVERY BOSS'S HALL MEASURED (`--only=halls --newfights=1 --placesanew=all --floors=3 --shots=<dir>`, on every laying of the floor: WS_LAYING=<name> for one;
## `--pics=1`: and a picture of the phone's whole screen, once he is awake). A line a hall: HALL {fight, laying, box (tiles, over what one can stand on), ground (square
## tiles), circle (across, the largest free one), at, open: what stands in the open, further than two tiles from a wall: [name, x, y, tiles across, tiles from the wall]}.
## Measured on what a body may stand on (floor_map.gd fits), a quarter of a tile apart, after he has woken (what his fight sets up stands then), from where he stands, within his room.
extends RefCounted

const Anew := preload("res://scripts/anew.gd")
const NewFloor := preload("res://scripts/new_floor.gd")
const SIDE := ["stoker", "warchief", "mistwolf"]
const Q := 4
var M


func run(main, _h, dir: String) -> void:
	M = main
	for q in str(M._arg("floors")).split(","):
		await _floor(q, dir)
		# (`--every=1`: and on every other laying of it that is dealt)
		var had := str(NewFloor.pick.get("floor" + q, ""))
		if M._arg("every") == "1" and had != "":
			for l in NewFloor.layings(NewFloor.base_of(had)):
				if l != had and not NewFloor.HELD_BACK.has(l):
					OS.set_environment("WS_LAYING", l)
					await _floor(q, dir)
			OS.unset_environment("WS_LAYING")
	print("HALLS DONE")


func _floor(q: String, dir: String) -> void:
	seed(5)
	if q == "final":
		M.open_endless(20)
		M.final_open = true
		M.go_final()
	else:
		M.visit_next = 1000 + int(q)
		M.go_to("floor" + q, "down" if int(q) > 1 else "start")
	await M._wait(1.5)
	var hero = M.hero
	hero.unhurt = true
	if M.sight != null:
		M.sight.see_all()
	var laying := str(NewFloor.pick.get("floor" + q, "final"))
	var told := {}
	for m in M._monsters.list.duplicate():
		if not is_instance_valid(m) or m.dead or m.art == null:
			continue
		var pack: bool = str(m.art.name).begins_with("turnkey")
		if not (m.boss or m.kind in SIDE or pack):
			continue
		var name := Anew.fight_name(m, pack)
		if told.has(name):
			continue
		told[name] = true
		if M._arg("pics") == "1":
			for o in M._monsters.list.duplicate():
				if is_instance_valid(o) and o != m and not o.boss and not o.kind in SIDE and not str(o.art.name if o.art != null else "").begins_with("turnkey") and not (pack and o.pack_id == m.pack_id):
					M._monsters.list.erase(o)
					o.queue_free()
		# (where he is met; and he is awake a while, the hero a few steps off)
		var was: Vector2 = m.world
		var room := _room(was)
		var at := _near(was, 4.0)
		hero.world = at
		hero._place()
		m.waits = false
		m.wake_up()
		if m.cine != null and is_instance_valid(m.cine):
			for i in 900:
				if not is_instance_valid(m.cine) or m.cine == null:
					break
				await M.get_tree().process_frame
		# (a side boss's arrival is told otherwise: long enough for it)
		for i in (900 if M._arg("pics") == "1" and (m.kind in SIDE or name in ["moth", "eye", "turnkey", "wordsmith", "unfinished"]) else 420 if m.kind in SIDE else 75):
			hero.life = hero.max_life
			await M.get_tree().process_frame
		if not is_instance_valid(m):
			continue
		_measure(name, laying, was, room)
		if M._arg("pics") == "1":
			await RenderingServer.frame_post_draw
			M.get_viewport().get_texture().get_image().save_png("%s/hall_%s_%s.png" % [dir, name, laying])
		m.life = 0.0
		m._die()
		await M._wait(0.6)


func _room(at: Vector2) -> Rect2:
	var best := Rect2(at - Vector2(16, 16), Vector2(32, 32))
	for r in M.map.rooms:
		var b := Rect2(float(r["x"]), float(r["y"]), float(r["w"]), float(r["h"]))
		if b.has_point(at) and b.get_area() < best.get_area():
			best = b
	return best.grow(1.0) if best.size.x < 32.0 or best.size.y < 32.0 else best


func _near(at: Vector2, d: float) -> Vector2:
	for r: float in [d, d - 1.0, d - 2.0, 1.2]:
		for k in 16:
			var p := at + Vector2.from_angle(TAU * (k + 2) / 16.0) * r
			if M.map.fits(p.x, p.y, 0.4) and M._monsters.clear(p.x, p.y, 0.4):
				return p
	return at


func _measure(name: String, laying: String, from: Vector2, room: Rect2) -> void:
	var map = M.map
	var ways := {}
	for d in map.doors:
		for i in d.get("way", []):
			ways[int(i)] = true
	var x0 := int(floor(room.position.x)) * Q
	var y0 := int(floor(room.position.y)) * Q
	var w := int(ceil(room.size.x) + 1) * Q
	var h := int(ceil(room.size.y) + 1) * Q
	var free := PackedByteArray()
	free.resize(w * h)
	for y in h:
		for x in w:
			var p := Vector2(x0 + x + 0.5, y0 + y + 0.5) / Q
			free[y * w + x] = 1 if room.has_point(p) and not ways.has(int(p.y) * map.w + int(p.x)) and map.fits(p.x, p.y, 0.1, true) else 0
	# (what of it one can come to from where he stands)
	var mine := PackedByteArray()
	mine.resize(w * h)
	var st: Array[int] = []
	var best := -1
	var far := 1e9
	for i in w * h:
		if free[i] == 1:
			var d := Vector2(i % w + x0, i / w + y0).distance_to(from * Q)
			if d < far:
				far = d
				best = i
	if best < 0:
		print("HALL {} %s: nowhere to stand" % name)
		return
	st.append(best)
	mine[best] = 1
	while not st.is_empty():
		var i: int = st.pop_back()
		for o in [[1, 0], [-1, 0], [0, 1], [0, -1]]:
			var x: int = i % w + o[0]
			var y: int = i / w + o[1]
			if x >= 0 and y >= 0 and x < w and y < h and mine[y * w + x] == 0 and free[y * w + x] == 1:
				mine[y * w + x] = 1
				st.append(y * w + x)
	# (the rest in lumps: the one that comes to the edge of it is the walls, every other a thing in the open or by the wall)
	var lump := PackedInt32Array()
	lump.resize(w * h)
	lump.fill(-1)
	var lumps: Array = []
	var box := [w, h, 0, 0]
	var ground := 0
	for s in w * h:
		if mine[s] == 1:
			ground += 1
			box = [mini(box[0], s % w), mini(box[1], s / w), maxi(box[2], s % w), maxi(box[3], s / w)]
			continue
		if lump[s] >= 0:
			continue
		var L := {"n": 0, "edge": false, "cells": [], "a": Vector2(1e9, 1e9), "b": Vector2(-1e9, -1e9)}
		var id := lumps.size()
		lump[s] = id
		st = [s]
		while not st.is_empty():
			var i: int = st.pop_back()
			var x := i % w
			var y := i / w
			L["n"] += 1
			L["cells"].append(i)
			L["a"] = L["a"].min(Vector2(x, y))
			L["b"] = L["b"].max(Vector2(x, y))
			if x == 0 or y == 0 or x == w - 1 or y == h - 1:
				L["edge"] = true
			for ox in range(-1, 2):
				for oy in range(-1, 2):
					var xx := x + ox
					var yy := y + oy
					if xx >= 0 and yy >= 0 and xx < w and yy < h and mine[yy * w + xx] == 0 and lump[yy * w + xx] < 0:
						lump[yy * w + xx] = id
						st.append(yy * w + xx)
		lumps.append(L)
	var all := PackedVector2Array()
	var wall := PackedVector2Array()
	for y in h:
		for x in w:
			var i := y * w + x
			if mine[i] == 1:
				continue
			var by := false
			for o in [[1, 0], [-1, 0], [0, 1], [0, -1]]:
				var xx: int = x + o[0]
				var yy: int = y + o[1]
				by = by or (xx >= 0 and yy >= 0 and xx < w and yy < h and mine[yy * w + xx] == 1)
			if by:
				all.append(Vector2(x, y))
				if lumps[lump[i]]["edge"]:
					wall.append(Vector2(x, y))
	var circle := 0.0
	var where := Vector2.ZERO
	for y in range(0, h, 2):
		for x in range(0, w, 2):
			if mine[y * w + x] == 0:
				continue
			var d := 1e9
			var p := Vector2(x, y)
			for q in all:
				d = minf(d, p.distance_squared_to(q))
				if d <= circle:
					break
			if d > circle:
				circle = d
				where = p
	var open: Array = []
	for L in lumps:
		if L["edge"]:
			continue
		var mid: Vector2 = (L["a"] + L["b"]) / 2.0
		var off := 1e9
		for i in L["cells"]:
			for q in wall:
				off = minf(off, Vector2(i % w, i / w).distance_squared_to(q))
		var c := (mid + Vector2(x0 + 0.5, y0 + 0.5)) / Q
		open.append([_name(c, (L["b"] - L["a"]).length() / Q / 2.0 + 0.6), snappedf(c.x, 0.1), snappedf(c.y, 0.1), snappedf(maxf(L["b"].x - L["a"].x, L["b"].y - L["a"].y) / Q + 1.0 / Q, 0.1), snappedf(sqrt(off) / Q, 0.1)])
	print("HALL " + JSON.stringify({"fight": name, "laying": laying, "box": [snappedf((box[2] - box[0] + 1) / float(Q), 0.1), snappedf((box[3] - box[1] + 1) / float(Q), 0.1)], "ground": roundi(ground / float(Q * Q)),
		"circle": snappedf(2.0 * sqrt(circle) / Q, 0.1), "at": [snappedf((where.x + x0) / Q, 0.1), snappedf((where.y + y0) / Q, 0.1)],
		"open": open.filter(func(o): return o[4] > 2.0), "by_wall": open.filter(func(o): return o[4] <= 2.0).size()}))


func _name(c: Vector2, near: float) -> String:
	var best := "?"
	var d := maxf(near, 1.0)
	for p in M.map.props:
		var q := Vector2(float(p["x"]), float(p["y"])).distance_to(c)
		if q < d:
			d = q
			best = str(p["kind"])
	return best
