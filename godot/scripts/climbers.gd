## FLOOR 2'S WALL CLIMBERS LAID ON THE FLOOR (climber.gd fights them; the Build lane's card draw-a-wall-climbing-cultist-for-floor-2):
## behind main.gd's switch WALL_CLIMBERS (`--climbers=1`), added to the floor's monsters as it is laid, after its packs are dealt and
## grown, so that the file and every other floor are as they were.
##   WHERE: each courtyard of the castle (a room on the way through it, plain or elite) whose far wall, up the screen, is the castle's
##     outer wall, with nothing behind it but the night: its longest straight stretch of that wall, with floor before it, is theirs.
##     On floor 2 as it is laid now, the three courtyards along its north wall and the two along its west.
##   HOW MANY: two to a plain courtyard, three to an elite one, spread along the stretch (two tiles apart at least): a pack of their
##     own, all woken as the hero comes into the courtyard.
##   THEIR NUMBERS: a plain floor-2 cultist's as the floor's file has it (its life, its blow, its pay), at its run's pace; no words.
extends RefCounted

const FloorMap := preload("res://scripts/floor_map.gd")

const KIND := "climber"
const FIGURE := "climber8"
## (the name over it where a name is shown: Story's to give it another)
const NAME := "Wall Climber"
const HOW_MANY := {"normal": 2, "elite": 3}
## (a stretch of wall long enough to come over: so many tiles; and how far apart two of a pack come over)
const RUN_LEAST := 3
const APART := 2
## (how high floor 2's walls stand, picture pixels, where the tops' file says nothing: assets/looks/floor2_tops.json)
const TOP := 148.0
## (its pace: its run's, art/wall_cultist.ts CLIMB_PACE; its body's radius, a small cultist's)
const PACE := 2.8
const RADIUS := 0.3


## The courtyards and where on their walls the climbers come over, for floor `map` (each {room, out, along, deep, top, tiles: the
## stretch's front tiles in order along it}); the tops' file `tops_file` for the walls' heights.
static func stretches(map, tops_file := "") -> Array:
	var tops := {}
	if tops_file != "" and preload("res://scripts/packed.gd").has(tops_file):
		var td = JSON.parse_string(preload("res://scripts/packed.gd").text(tops_file))
		if td is Dictionary and td.get("pics") is Dictionary:
			for k in td["pics"].keys():
				var bits: PackedStringArray = str(k).split(" ")
				if bits.size() >= 3:
					tops[Vector2i(int(bits[1]), int(bits[2]))] = float(td["pics"][k][5])
	var out := []
	for r in map.rooms:
		if not (r is Dictionary) or not HOW_MANY.has(str(r.get("kind", ""))) or int(r.get("path", -1)) < 0:
			continue
		var best := {}
		# (its far walls: the row above it, coming in along y; the column to its left, coming in along x)
		for o in [Vector2i(0, 1), Vector2i(1, 0)]:
			var al := Vector2i(o.y, o.x)
			var first: Vector2i = Vector2i(int(r["x"]), int(r["y"])) - o
			var n: int = int(r["w"]) if o.y == 1 else int(r["h"])
			var run := []
			var runs := []
			for j in n:
				var t: Vector2i = first + al * j
				var ok := _comes_over(map, t, o)
				if ok:
					run.append(t)
				if (not ok or j == n - 1) and not run.is_empty():
					runs.append(run)
					run = []
			for rr in runs:
				if rr.size() >= RUN_LEAST and (best.is_empty() or rr.size() > (best["tiles"] as Array).size()):
					var t0: Vector2i = rr[0]
					var deep := 1
					while deep < 4 and map.tile(t0.x - o.x * deep, t0.y - o.y * deep) == FloorMap.WALL:
						deep += 1
					var hh := TOP
					for q in [t0, t0 - o]:
						if tops.has(q):
							hh = float(tops[q])
							break
					best = {"room": r, "out": Vector2(o), "along": Vector2(al), "deep": deep, "top": hh, "tiles": rr}
		if not best.is_empty():
			out.append(best)
	return out


## Whether one may come over the wall at its front tile `t`, coming in the way `o`: a wall, a tile to four thick, with the night behind
## it, and three tiles of floor before it.
static func _comes_over(map, t: Vector2i, o: Vector2i) -> bool:
	if map.tile(t.x, t.y) != FloorMap.WALL:
		return false
	var deep := 1
	while deep < 4 and map.tile(t.x - o.x * deep, t.y - o.y * deep) == FloorMap.WALL:
		deep += 1
	if map.tile(t.x - o.x * deep, t.y - o.y * deep) != FloorMap.VOID:
		return false
	for k in range(1, 4):
		if not map.walkable(t.x + o.x * k, t.y + o.y * k):
			return false
	return true


## Lay them: added to the floor's monsters `mdata` (its records and its kinds), on `map`. How many were laid.
static func lay(mdata: Dictionary, map, tops_file := "") -> int:
	var list: Array = mdata.get("monsters", [])
	var defs: Dictionary = mdata.get("defs", {})
	if not defs.has("cultist"):
		return 0
	# (a plain cultist of the floor's, for its numbers)
	var plain := {}
	var top_id := 0
	var top_pack := 0
	for d in list:
		if not (d is Dictionary):
			continue
		top_id = maxi(top_id, int(d.get("id", 0)))
		top_pack = maxi(top_pack, int(d.get("packId", 0)))
		if plain.is_empty() and d.get("kind") == "cultist" and not d.get("elite", false) and not d.get("champion", false) \
				and not d.get("boss", false) and (d.get("words", []) as Array).is_empty() and d.get("row") == null and d.get("rarity") == null:
			plain = d
	var c: Dictionary = defs["cultist"]
	if plain.is_empty():
		plain = {"life": c["life"], "maxLife": c["life"], "dmgMin": c["dmgMin"], "dmgMax": c["dmgMax"], "xp": c["xp"]}
	var def: Dictionary = c.duplicate(true)
	def["kind"] = KIND
	def["name"] = NAME
	def["speed"] = PACE
	def["radius"] = RADIUS
	def["ranged"] = false
	def["range"] = 1.4
	def["windup"] = 0.66
	def["cooldown"] = 1.2
	def["projSpeed"] = 0
	def["keepMax"] = 0
	def["element"] = "phys"
	def["weight"] = 0
	defs[KIND] = def
	var laid := 0
	for s in stretches(map, tops_file):
		var r: Dictionary = s["room"]
		var tiles: Array = s["tiles"]
		var many: int = mini(int(HOW_MANY[str(r["kind"])]), maxi(1, (tiles.size() + APART - 1) / APART))
		top_pack += 1
		# (spread along the stretch, from its middle out)
		var picks := _spread(tiles.size(), many)
		for n in picks.size():
			var j: int = picks[n]
			var t: Vector2i = tiles[j]
			var o: Vector2 = s["out"]
			var al: Vector2 = s["along"]
			var base := Vector2(t) + Vector2(0.5, 0.5)
			var foot := base - o * (float(s["deep"]) - 1.0) - o * 0.5 - o * 0.22
			top_id += 1
			var rec := {"id": top_id, "kind": KIND, "name": NAME, "x": foot.x, "y": foot.y, "r": RADIUS, "fx": o.x, "fy": o.y,
				"life": plain["life"], "maxLife": plain.get("maxLife", plain["life"]), "dmgMin": plain["dmgMin"], "dmgMax": plain["dmgMax"],
				"speed": PACE, "elite": false, "champion": false, "boss": false, "state": "sleep", "t": 0, "cd": 0, "packId": top_pack,
				"anim": "idle", "animT": 0.0, "xp": plain.get("xp", c["xp"]), "seed": fmod(0.618034 * float(top_id), 1.0), "figure": FIGURE,
				"words": [], "half": [], "carries": [],
				"a1": {"ox": o.x, "oy": o.y, "lx": al.x, "ly": al.y, "bx": base.x, "by": base.y, "deep": s["deep"], "top": s["top"],
					# (how far along the stretch it may go each way from its own place: to its ends, a little short of them)
					"lo": float(0 - j) + 0.2, "hi": float(tiles.size() - 1 - j) - 0.2,
					"rx": float(r["x"]), "ry": float(r["y"]), "rw": float(r["w"]), "rh": float(r["h"]),
					"n": n, "of": picks.size()}}
			list.append(rec)
			laid += 1
	mdata["monsters"] = list
	mdata["defs"] = defs
	return laid


## `many` places along a stretch of `size` tiles, at least APART apart, spread from its middle out (indices, in order along it).
static func _spread(size: int, many: int) -> Array:
	if many <= 1:
		return [size / 2]
	var out := []
	var gap := float(size - 1) / float(many)
	for i in many:
		# (in from the stretch's ends; where that would bring two nearer than APART, from end to end)
		var k: float = gap * (float(i) + 0.5) if gap >= float(APART) else float(i) * float(size - 1) / float(many - 1)
		out.append(clampi(roundi(k), 0, size - 1))
	return out
