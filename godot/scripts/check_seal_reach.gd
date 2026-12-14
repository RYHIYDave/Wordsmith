## WHAT A WORD DOOR SEALS (`--only=sealreach`): for every layout the game can lay (each floor's files as main.gd _files_today names
## them, floors 1 to 20, and every laying of them in assets/newfloor/layouts.json), a flood fill from `start` over `walk`, every
## door's tiles passable but a word door's (sealed till the word is spoken: worddoor). WRONG if any of these is not reached: the boss's
## place, the waypoint, the way down (its exit, its stairs), every lever, the furnace's keeper and crank and a tile of its room, the
## arena's room, the middle of every door that is not a word door, and any quest piece's place the layout names (the jars, the
## captain, the Meldstone's place, the landing, the temple, the key gate, the body; the Keep's songbird in land.json). A point is
## reached when a tile reached lies within a tile and a half of it (what stands on it is often solid). The walk grid is the game's own
## (floor_map.gd, its land's ways and all), not the layout's bare `walk`; floor 20's top is come up onto by the tower's stair
## (act3/tower.gd), so it is reached when that is. A laying that fails is right
## only if new_floor.gd holds it back (HELD_BACK). Then new_floor.gd choose(): 2,000 visit numbers for floor 3, with and without a
## `last` (each laying in turn), never deal a held-back laying, nor the last while there is another; and with `kept` on a held-back
## laying it is that laying. One line a laying that fails, saying what is lost; the last line SEALREACH: N checks, M wrong.
extends RefCounted

const NewFloor := preload("res://scripts/new_floor.gd")
const Packed := preload("res://scripts/packed.gd")

var n := 0
var wrong := 0


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		wrong += 1
	print("SEALREACH %s: %s" % ["OK" if ok else "WRONG", what])


func run(main, _hero, _dir: String) -> void:
	var names: Array = []
	for f in range(1, 21):
		var base: String = main._files_today("floor%d" % f)
		if not Packed.has("res://assets/%s/layout.json" % base):
			continue
		for nm in NewFloor.layings(base):
			if not names.has(nm):
				names.append(nm)
	# (and every laying the list names, whether or not today's files go by its floor's)
	var L: Dictionary = NewFloor.list()
	for k in L:
		for nm in L[k]:
			if not names.has(nm) and Packed.has("res://assets/%s/layout.json" % nm):
				names.append(nm)
	var failed: Array = []
	for nm in names:
		var lost := _lost(nm)
		var held: bool = NewFloor.HELD_BACK.has(nm)
		if lost.is_empty():
			_line(not held, "%s: everything needed reached%s" % [nm, " (but HELD BACK)" if held else ""])
		else:
			failed.append(nm)
			_line(held, "%s%s: NOT REACHED without a word door: %s" % [nm, " (held back)" if held else "", ", ".join(lost)])
	print("SEALREACH layouts: %d, failing the reach: %s" % [names.size(), failed])
	# --- choose()
	var base3: String = main._files_today("floor3")
	var all3: Array = NewFloor.layings(base3)
	var held_dealt := 0
	var last_dealt := 0
	var seen := {}
	var was_last: Dictionary = NewFloor.last.duplicate()
	for lastv in [""] + all3:
		NewFloor.last = {}
		if lastv != "":
			NewFloor.last["floor3"] = lastv
		for seed in 2000:
			var got: String = NewFloor.choose("floor3", base3, seed)
			seen[got] = int(seen.get(got, 0)) + 1
			if NewFloor.HELD_BACK.has(got):
				held_dealt += 1
			if lastv != "" and got == lastv:
				last_dealt += 1
	NewFloor.last = was_last
	_line(held_dealt == 0 and last_dealt == 0 and seen.size() == all3.filter(func(x): return not NewFloor.HELD_BACK.has(x)).size(),
		"choose(floor3) over 2000 visit numbers x %d lasts (none, and each of %s): held back dealt %d times, the last dealt %d times; dealt %s" % [all3.size() + 1, all3, held_dealt, last_dealt, seen])
	for k in NewFloor.HELD_BACK:
		if all3.has(k):
			var got_k: String = NewFloor.choose("floor3", base3, 7, k)
			_line(got_k == k, "choose(floor3, kept=%s): %s (a saved game on it is laid as it was)" % [k, got_k])
	print("SEALREACH: %d checks, %d wrong" % [n, wrong])


## What a layout needs that is not reached from its start without a word door: [] if all is.
func _lost(nm: String) -> Array:
	var d: Dictionary = JSON.parse_string(Packed.text("res://assets/%s/layout.json" % nm))
	var land = null
	if Packed.has("res://assets/%s/land.json" % nm):
		land = JSON.parse_string(Packed.text("res://assets/%s/land.json" % nm))
	# (the walk grid as the game builds it, its land's ways and all: floor_map.gd)
	var fm = preload("res://scripts/floor_map.gd").new("res://assets/%s/layout.json" % nm)
	var w: int = fm.w
	var h: int = fm.h
	var go_on := PackedByteArray()
	go_on.resize(w * h)
	for i in w * h:
		go_on[i] = 1 if fm.walk[i] != 0 else 0
	var doors: Array = d.get("doors", [])
	for dr in doors:
		if str(dr.get("kind", "")) == "worddoor":
			continue
		for key in ["tiles", "way"]:
			for t in dr.get(key, []):
				if int(t) >= 0 and int(t) < w * h:
					go_on[int(t)] = 1
	# (a word door's own tiles shut, whatever the walk grid says)
	for dr in doors:
		if str(dr.get("kind", "")) == "worddoor":
			for key in ["tiles", "way"]:
				for t in dr.get(key, []):
					if int(t) >= 0 and int(t) < w * h:
						go_on[int(t)] = 0
	var st: Dictionary = d["start"]
	var seen := PackedByteArray()
	seen.resize(w * h)
	var q := PackedInt32Array()
	var s0 := floori(float(st["y"])) * w + floori(float(st["x"]))
	seen[s0] = 1
	q.append(s0)
	var i := 0
	while i < q.size():
		var c: int = q[i]
		i += 1
		var x: int = c % w
		var y: int = c / w
		for dv in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
			var nx: int = x + dv.x
			var ny: int = y + dv.y
			if nx < 0 or ny < 0 or nx >= w or ny >= h:
				continue
			var j: int = ny * w + nx
			if seen[j] == 0 and go_on[j] != 0:
				seen[j] = 1
				q.append(j)
	# (FLOOR 20, THE QUIET TOWER: its top a place of its own, come up onto through the trapdoor by walking up the tower's stair
	# (act3/tower.gd): the stair reached, the top is too, from where he arrives on it)
	if land is Dictionary and land.get("tower") is Dictionary:
		var tw: Dictionary = land["tower"]
		var sx := int(float(tw["stair"]["x"]))
		var sy := int(float(tw["stair"]["y"]))
		var up := false
		for dy in range(-2, 3):
			for dx in range(-2, 3):
				var tx := sx + dx
				var ty := sy + dy
				if tx >= 0 and ty >= 0 and tx < w and ty < h and seen[ty * w + tx] != 0:
					up = true
		if up:
			var ar0: Dictionary = tw["top"]["arrive"]
			var a0 := floori(float(ar0["y"])) * w + floori(float(ar0["x"]))
			if seen[a0] == 0:
				seen[a0] = 1
				q.append(a0)
				while i < q.size():
					var c2: int = q[i]
					i += 1
					var x2: int = c2 % w
					var y2: int = c2 / w
					for dv2 in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
						var nx2: int = x2 + dv2.x
						var ny2: int = y2 + dv2.y
						if nx2 < 0 or ny2 < 0 or nx2 >= w or ny2 >= h:
							continue
						var j2: int = ny2 * w + nx2
						if seen[j2] == 0 and go_on[j2] != 0:
							seen[j2] = 1
							q.append(j2)
	var near := func(px: float, py: float) -> bool:
		for dy in range(-2, 3):
			for dx in range(-2, 3):
				var tx := floori(px) + dx
				var ty := floori(py) + dy
				if tx < 0 or ty < 0 or tx >= w or ty >= h:
					continue
				if seen[ty * w + tx] != 0 and Vector2(tx + 0.5, ty + 0.5).distance_to(Vector2(px, py)) <= 1.6:
					return true
		return false
	var in_rect := func(r: Dictionary) -> bool:
		for ty in range(int(r["y"]), int(r["y"]) + int(r["h"])):
			for tx in range(int(r["x"]), int(r["x"]) + int(r["w"])):
				if tx >= 0 and ty >= 0 and tx < w and ty < h and seen[ty * w + tx] != 0:
					return true
		return false
	var idx := func(t: int) -> bool:
		return near.call(float(t % w) + 0.5, float(t / w) + 0.5)
	var lost: Array = []
	var pt := func(tag: String, v) -> void:
		if v is Dictionary and v.has("x") and v.has("y") and not near.call(float(v["x"]), float(v["y"])):
			lost.append("%s at (%s, %s)" % [tag, v["x"], v["y"]])
	pt.call("the boss's place", d.get("boss"))
	pt.call("the waypoint", d.get("waypoint"))
	for lv in d.get("levers", []):
		pt.call("a lever (room %s)" % str(lv.get("room", "?")), lv)
	var fu = d.get("furnace")
	if fu is Dictionary:
		# (its `keeper` and `crank` are what stands there by number, not tiles: the arena's places say where, below)
		if fu.get("room") is Dictionary and not in_rect.call(fu["room"]):
			lost.append("the furnace's room")
	var ar = d.get("arena")
	if ar is Dictionary:
		if ar.get("room") is Dictionary and not in_rect.call(ar["room"]):
			lost.append("the arena's room (hung from room %s)" % str(ar.get("from", "?")))
		pt.call("the arena's crank", ar.get("crank"))
		pt.call("the arena's keeper", ar.get("keeper"))
	for k in doors.size():
		var dr: Dictionary = doors[k]
		if str(dr.get("kind", "")) != "worddoor" and dr.get("middle") is Dictionary:
			pt.call("door %d's middle (%s, room %s)" % [k, dr.get("kind", ""), str(dr.get("room", "?"))], dr["middle"])
	# (the way down: its exit's tiles, its stairs)
	var wy = d.get("ways")
	if wy is Dictionary:
		var ex = wy.get("exit")
		if ex is Dictionary and not (ex.get("tiles", []) as Array).is_empty():
			var any := false
			for t in ex["tiles"]:
				any = any or idx.call(int(t))
			if not any:
				lost.append("the way down (its exit)")
		pt.call("the way down (its stair)", wy.get("stair"))
	for s in d.get("stairs", []):
		pt.call("a stair down", s)
	for key in ["jar", "captainJar", "captain", "stone", "landing", "body", "keyGate"]:
		var v = d.get(key)
		if v is Dictionary and v.has("x"):
			pt.call(key, v)
		elif v is Dictionary and v.has("middle"):
			pt.call(key, v["middle"])
	var tp = d.get("temple")
	if tp is Dictionary:
		for key in tp:
			if tp[key] is Dictionary and tp[key].has("x"):
				pt.call("the temple's %s" % key, tp[key])
	if land is Dictionary and land.get("keep") is Dictionary:
		var kp: Dictionary = land["keep"]
		for key in ["bird", "throne"]:
			pt.call("the Keep's %s" % key, kp.get(key))
	return lost
