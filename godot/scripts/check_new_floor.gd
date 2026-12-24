## A FLOOR LAID NEW ON EACH VISIT: ITS CHECK AND PICTURES (`--only=newfloor --shots=<dir>`; new_floor.gd, main.gd NEW_FLOOR; the plan:
## docs/design/floor_each_visit.md). Floors 1 to 10, those with layings in the list (assets/newfloor/layouts.json), each laid from them.
## THE OPEN FLOORS (6 to 10) beside what is below: each laying's strongholds as many as today's (its holds.json; each its gate's foot
## and its altar reached, its hall's look there), its boss's ground where today's has one, its land of today's kind; floor 6's
## carvers' floor (the Foreman in it), spoil pit and lookout reached; floor 7's sky and its three lookouts' views; floor 10's own
## walkways (walkways.json and each one's picture), laid as the game lays them. Every picture a look names is there, and each laying
## but today's is packed small (tools/new_floor_pack.py, packed.gd).
## 1. THE SWITCH OFF (`--newfloor=0`; committed ON at his yes, 11 Dec 2026): each floor come onto twice is today's, its files and its
##    look today's (each floor's today's, TODAY), its tiles those of today's files, and no number drawn for its laying.
## 2. THE LAYINGS, from their files: at least four of each floor (today's and three), each with its files and its look, each a floor
##    of its own (no two the same tiles); and each with the floor's own pieces as today's has them (its set rooms, its kinds of doors
##    and gates, its levers, the boss's hall and gate, the furnace and the Stoker's arena, the cell row, the waypoint, the fallen
##    wordsmith, the stairwell's places, floor 1's gate up to the town; floor 4's diggers' breach and its two rooms, the room that
##    locks; floor 5's temple, the keys its door needs, the keybearers' ground, the bone heaps; floor 8 (open ground): its land,
##    its strongholds (holds.json, as many as today's, each hall's look), the Cantor's ground (boss.json: his kind, his hall's
##    size as today's)).
## 3. THE SWITCH ON, IN THE GAME: each floor come onto VISITS times from town. Each visit: one of its layings, never the one before;
##    its files and look that laying's; the hero set down on ground he may stand on; THE FIXED PIECES THERE (the boss of today's kind,
##    the Stoker and the furnace on floor 3, the cell row's turnkey on floor 2, the fallen wordsmith on floor 1) AND REACHED on foot
##    from where he comes in, every door and gate as if open: the boss's point, the stairwell's places, the waypoint, every lever, the
##    fallen wordsmith, the Stoker's crank, floor 1's gate up to the town, floor 3's door out the back; floor 4: the diggers' breach
##    laid (its mouth, its pass-by and gallery, the lesser fleshmancer at his heap, the miners' strongbox), the room that locks, the
##    lever's gated room, the cave out of the boss's hall; floor 5: the temple's chained door and its rooms, the two keybearers on
##    their ground before it, the Fleshmancer's bone heaps, the cage up the shaft, the room that locks; floor 8: the second hollow,
##    the Cantor in his ground, each stronghold's gate's foot, altar, guards' places and yard, and through its gate its hall from
##    where he comes in to where its fight stands, the waypoint; laid in under LAID_MS (open floors); NO CHEST OUT OF REACH; no
##    monster out of reach. Over the visits every laying. How long laying the floor took (the place laid and he set in it).
## 4. A FLOOR STAYS THE SAME WHILE HE IS ON IT (each floor): a while on it, the same laying; the save keeps its name with the visit's
##    number, and a game brought back onto that floor lays it again, its tiles that laying's.
## FLOOR 9, THE PINEWOOD (an open floor): each laying with its land, its stronghold and the stronghold's hall's look; in the game the
##    troll chieftain in his camp and the mist wolf in her glade, each reached; the camp and the glade reached; the stronghold's gate's
##    foot, altar, guards' places and yard reached, and through its gate its hall from where he comes in to where its fight stands.
## 5. PICTURES (with --shots): each floor on one of its new layings, from a room on the way: <dir>/floor<N>_new.png.
## A line a thing, OK or WRONG; then the sum, NEWFLOOR.
extends RefCounted

const Main := preload("res://scripts/main.gd")
const NewFloor := preload("res://scripts/new_floor.gd")
const Save := preload("res://scripts/save.gd")
const Packed := preload("res://scripts/packed.gd")
const Look := preload("res://scripts/look.gd")
const BossGround := preload("res://scripts/act1/boss_ground.gd")

## (the floors looked at: each of these whose today's floor has layings in the list, assets/newfloor/layouts.json)
const FLOORS := [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
const TODAY := {1: "floor1v4", 2: "floor2v3", 3: "floor3v4", 4: "floor4v4", 5: "floor5v4", 6: "floor6v3", 7: "floor7v3", 8: "floor8v3",
	9: "floor9", 10: "floor10v3"}
## (an open floor, 6 to 10, laid in at most this, ms: the place laid and he set in it)
const LAID_MS := 1500
const Stone := preload("res://scripts/act1/colossus_fight.gd")
const F10Walk := preload("res://scripts/act1/f10_walkways.gd")
const VISITS := 6
const LEAST := 4
const MOST := 16

var M
var h
var n := 0
var bad: Array = []


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("NEWFLOOR %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _json(path: String):
	return JSON.parse_string(Packed.text(path))


func _hash(list) -> int:
	var x := 0
	for t in list:
		x = (x * 31 + int(t)) & 0xffffffff
	return x


## The floor's pieces as a layout file has them.
func _pieces(L: Dictionary) -> Dictionary:
	var flags := {}
	for r in L["rooms"]:
		for f in ["gated", "nook", "locks", "stoker", "temple", "row", "breach"]:
			if r.has(f):
				flags[f] = true
	var kinds := {}
	for d in L.get("doors", []):
		kinds[str(d["kind"])] = int(kinds.get(str(d["kind"]), 0)) + 1
	var ks := kinds.keys()
	ks.sort()
	var fl := flags.keys()
	fl.sort()
	var ways := []
	if L.get("ways") is Dictionary:
		for k in L["ways"]:
			var v = L["ways"][k]
			if v != null and not (v is Array and v.is_empty()) and not (v is float and v < 0):
				ways.append(k)
	ways.sort()
	return {"rooms": fl, "doors": ks, "bossgates": int(kinds.get("bossgate", 0)), "levers": (L.get("levers", []) as Array).size(),
		"boss": L.get("boss") != null, "furnace": L.get("furnace") != null, "arena": L.get("arena") != null, "temple": L.get("temple") != null,
		"body": L.get("body") != null, "waypoint": L.get("waypoint") != null, "stairs": (L.get("stairs", []) as Array).size() > 0,
		"cellRow": L.get("cellRow") != null, "breach": L.get("breach") != null, "ways": ways,
		# (floors 4 and 5: the breach's two rooms, the rooms that lock, the keys the temple's door needs, the keybearers' ground, the heaps)
		"breachRooms": _breach_rooms(L), "locks": (L["rooms"] as Array).filter(func(r): return bool(r.get("locks", false))).size(),
		"templeNeed": int((L["temple"] as Dictionary).get("need", 0)) if L.get("temple") is Dictionary else 0, "keyGate": L.get("keyGate") != null,
		"heaps": (L["heaps"] as Array).size() if L.get("heaps") is Array else 0}


## An open floor's own pieces from its files: its land's kind and areas (not the way's own), its strongholds, its boss's ground
## (his kind and his hall's size: the Cantor's hall as today's on floor 8).
func _outdoor(nm: String) -> Dictionary:
	var land: Dictionary = _json("res://assets/%s/land.json" % nm) if Packed.has("res://assets/%s/land.json" % nm) else {}
	var roles := {}
	for a in land.get("areas", []):
		if str(a["role"]) != "path":
			roles[str(a["role"])] = int(roles.get(str(a["role"]), 0)) + 1
	var out := {"land": str(land.get("kind", "")), "roles": roles, "holds": _holds_of(nm).size()}
	if Packed.has("res://assets/%s/boss.json" % nm):
		var bj: Dictionary = _json("res://assets/%s/boss.json" % nm)
		var a: Dictionary = bj.get("area", {})
		out["bossGround"] = "%s, %sx%s" % [bj.get("kind"), a.get("rx"), a.get("ry")]
	return out


func _breach_rooms(L: Dictionary) -> Array:
	var out := []
	for r in L["rooms"]:
		if r.has("breach"):
			out.append(str(r["breach"]))
	out.sort()
	return out


## Whether some tile of room `r` is reached.
func _room_reached(got: PackedInt32Array, w: int, r: Dictionary) -> bool:
	for y in range(int(r["y"]), int(r["y"]) + int(r["h"])):
		for x in range(int(r["x"]), int(r["x"]) + int(r["w"])):
			if got[y * w + x] >= 0:
				return true
	return false


## Steps on foot (4 ways round) from `from` over `walk`: -1, not reached.
func _dist(walk: PackedByteArray, w: int, hh: int, from: Vector2i) -> PackedInt32Array:
	var got := PackedInt32Array()
	got.resize(w * hh)
	got.fill(-1)
	if from.x < 0 or from.y < 0 or from.x >= w or from.y >= hh:
		return got
	var q := PackedInt32Array([from.y * w + from.x])
	got[from.y * w + from.x] = 0
	var i := 0
	while i < q.size():
		var t: int = q[i]
		i += 1
		var x := t % w
		if x + 1 < w and got[t + 1] < 0 and walk[t + 1] != 0:
			got[t + 1] = got[t] + 1
			q.append(t + 1)
		if x > 0 and got[t - 1] < 0 and walk[t - 1] != 0:
			got[t - 1] = got[t] + 1
			q.append(t - 1)
		if t + w < w * hh and got[t + w] < 0 and walk[t + w] != 0:
			got[t + w] = got[t] + 1
			q.append(t + w)
		if t - w >= 0 and got[t - w] < 0 and walk[t - w] != 0:
			got[t - w] = got[t] + 1
			q.append(t - w)
	return got


func _near(got: PackedInt32Array, w: int, hh: int, p: Vector2, r := 1) -> bool:
	for dy in range(-r, r + 1):
		for dx in range(-r, r + 1):
			var x := int(floor(p.x)) + dx
			var y := int(floor(p.y)) + dy
			if x >= 0 and y >= 0 and x < w and y < hh and got[y * w + x] >= 0:
				return true
	return false


## How far into a land's blob `b` point `p` is (below 1 inside; its wobble left out: act1_layout.ts blobDist).
func _blob(b: Dictionary, p: Vector2) -> float:
	var c := cos(float(b["rot"]))
	var s := sin(float(b["rot"]))
	var u := ((p.x - float(b["x"])) * c + (p.y - float(b["y"])) * s) / float(b["rx"])
	var v := (-(p.x - float(b["x"])) * s + (p.y - float(b["y"])) * c) / float(b["ry"])
	return sqrt(u * u + v * v)
## A laying's tiles as the game lays them: its layout's, and on floor 10 its walkways' ground and the water round them made over
## (act1/f10_walkways.gd lay, its switch on).
func _laid(nm: String) -> Array:
	var t: Array = (_json("res://assets/%s/layout.json" % nm)["tiles"] as Array).duplicate()
	if F10Walk.on() and Packed.has("res://assets/%s/walkways.json" % nm):
		var D: Dictionary = _json("res://assets/%s/walkways.json" % nm)
		for e in D["edits"]:
			t[int(e[0])] = 1
		for i in D["pit"]:
			if int(t[int(i)]) == 2:
				t[int(i)] = 3
	return t


func _v(o) -> Vector2:
	return Vector2(float(o["x"]), float(o["y"]))


## Into town, then onto floor `f` from it by its way in ("start"; floor 1 by the town's stairs too, "stairs"): how long the place took
## to lay, in thousandths of a second.
func _visit(f: int, arrive := "start") -> int:
	if M.place != "town":
		M.go_to("town", "start")
		await M._wait(1.5)
	while M._going:
		await M._wait(0.1)
	var t0 := Time.get_ticks_msec()
	M._build("floor%d" % f, arrive)
	M._arrived()
	var ms := Time.get_ticks_msec() - t0
	await M._wait(1.0)
	return ms


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	h.walked = 1000.0
	M.loot.taught = true
	_line(Main.NEW_FLOOR, "its switch on as committed, at his yes to the maps, 11 Dec 2026 (main.gd NEW_FLOOR %s)" % Main.NEW_FLOOR)
	var asked: String = M._arg("newfloor")
	# (--nffloors=2,3 looks at those floors only, for a quick look; the check is every floor with layings)
	# (`--floor=7`: that one alone)
	var floors: Array = FLOORS.filter(func(f): return NewFloor.list().has(TODAY[f]) and (M._arg("floor") == "" or int(M._arg("floor")) == f))
	if M._arg("nffloors") != "":
		floors = Array(M._arg("nffloors").split(",")).map(func(x): return int(x))

	# (--nfsame=<dir>: only the pictures for the packing's pixel compare, tools/new_floor_pack.py: each laying of the floors asked
	# laid, and pictured from the same few places after the same frames, the monsters held still)
	if M._arg("nfsame") != "":
		await _same_shots(floors, M._arg("nfsame"))
		return

	# 1. THE SWITCH OFF
	NewFloor.on = false
	for f in floors:
		var today: Dictionary = _json("res://assets/%s/layout.json" % TODAY[f])
		var same := true
		var what := ""
		for k in 2:
			M._visit_early = -2
			await _visit(f)
			var files: String = Main.files_of("floor%d" % f)
			var look: String = M.look.place if M.look != null else ""
			var tiles_same: bool = _hash(M.map.tiles) == _hash(_laid(TODAY[f])) and M.map.w == int(today["w"])
			same = same and files == TODAY[f] and look == Main.look_of("floor%d" % f) and look.begins_with(TODAY[f]) and tiles_same and M._visit_early == -1 and NewFloor.pick.is_empty()
			what = "files %s, look %s, tiles %s, no laying's number drawn %s" % [files, look, "today's" if tiles_same else "OTHER", M._visit_early == -1]
		_line(same, "switch off, floor %d come onto twice: exactly as today (%s)" % [f, what])

	# 2. THE LAYINGS, FROM THEIR FILES
	var all := {}
	for f in floors:
		var names: Array = NewFloor.layings(TODAY[f])
		all[f] = names
		_line(names.size() >= LEAST and names[0] == TODAY[f], "floor %d: %d layings, today's first: %s" % [f, names.size(), ", ".join(names)])
		var P0 := _pieces(_json("res://assets/%s/layout.json" % TODAY[f]))
		if f >= 6:
			P0.merge(_open_pieces(TODAY[f]))
		var hashes := {}
		for nm in names:
			var need := ["res://assets/%s/layout.json" % nm, "res://assets/%s/monsters.json" % nm, "res://assets/%s/ground.json" % nm,
				"res://assets/looks/%s.json" % nm, "res://assets/looks/%s_pics.json" % nm, "res://assets/looks/%s.png" % nm]
			if f == 1:
				need.append_array(["res://assets/%s/gate.json" % nm, "res://assets/looks/%s_stair_0.png" % nm])  # (THE STAIRWELL FILMS CUT: one sheet a film, tools/stair_films_cut.py)
			if f == 9:
				need.append_array(["res://assets/%s/holds.json" % nm, "res://assets/%s/land.json" % nm])
				var hs0 = _json("res://assets/%s/holds.json" % nm) if Packed.has("res://assets/%s/holds.json" % nm) else {}
				for q in (hs0.get("holds", []) if hs0 is Dictionary else []):
					for s in [".json", ".png", "_pics.json"]:
						need.append("res://assets/looks/%s_hold%d%s" % [nm, int(q["n"]), s])
			if f == 2:
				for s in ["_keep.json", "_cover.json", "_gate.json", "_tops.json", "_rock.json", "_cliff.json"]:
					need.append("res://assets/looks/%s%s" % [nm, s])
			if f >= 6:
				# (the open floors: the files today's has (its strongholds, its boss's ground, its land), each stronghold's hall's look)
				for s2 in ["holds.json", "boss.json", "land.json"]:
					if FileAccess.file_exists("res://assets/%s/%s" % [TODAY[f], s2]):
						need.append("res://assets/%s/%s" % [nm, s2])
				for k2 in _holds_of(TODAY[f]).size():
					need.append_array(["res://assets/looks/%s_hold%d.json" % [nm, k2], "res://assets/looks/%s_hold%d_pics.json" % [nm, k2]])
			need.append_array(_look_pics(nm))
			if f >= 6:
				for k2 in _holds_of(TODAY[f]).size():
					need.append_array(_look_pics("%s_hold%d" % [nm, k2]))
			# (floor 10: THE FEN'S WALKWAYS REMADE and each one's picture)
			if f == 10:
				need.append("res://assets/%s/walkways.json" % nm)
				if Packed.has("res://assets/%s/walkways.json" % nm):
					for wk in _json("res://assets/%s/walkways.json" % nm)["walks"]:
						need.append("res://assets/%s/%s" % [nm, str(wk["png"])])
			var missing := need.filter(func(p): return not Packed.has(p))
			var L: Dictionary = _json("res://assets/%s/layout.json" % nm) if missing.is_empty() or Packed.has(need[0]) else {}
			var P := _pieces(L) if not L.is_empty() else {}
			if f >= 6 and not L.is_empty():
				P.merge(_open_pieces(nm))
			var diff := []
			for k in P0:
				if not P.has(k) or str(P[k]) != str(P0[k]):
					diff.append("%s %s (today %s)" % [k, str(P.get(k)), str(P0[k])])
			if f >= 6 and missing.is_empty():
				for k in _outdoor(TODAY[f]):
					var o0 = _outdoor(TODAY[f])[k]
					var o1 = _outdoor(nm)[k]
					if str(o0) != str(o1):
						diff.append("%s %s (today %s)" % [k, str(o1), str(o0)])
			var hs := _hash(L.get("tiles", []))
			var twin: String = hashes.get(hs, "")
			hashes[hs] = nm
			# (packed small, tools/new_floor_pack.py: no plain layout nor .png look of its own left; today's as it was)
			var packed: bool = nm == TODAY[f] or not (FileAccess.file_exists(need[0]) or FileAccess.file_exists("res://assets/looks/%s.png" % nm))
			_line(missing.is_empty() and diff.is_empty() and twin == "" and packed, "floor %d, %s (seed %s, %dx%d): its files and look%s; the floor's own pieces as today's%s; a floor of its own%s; %s" % [f, nm,
				str(L.get("seed", "?")), int(L.get("w", 0)), int(L.get("h", 0)), "" if missing.is_empty() else " MISSING %s" % [missing],
				"" if diff.is_empty() else ": NOT: %s" % "; ".join(diff), "" if twin == "" else ": NOT, the same tiles as %s" % twin,
				"as it was" if nm == TODAY[f] else ("packed" if packed else "NOT packed")])

	# 3. THE SWITCH ON, IN THE GAME
	NewFloor.on = true
	NewFloor.last = {}
	var shot_of := {}
	for f in floors:
		var today_m: Dictionary = _json("res://assets/%s/monsters.json" % TODAY[f])
		var boss_kind := ""
		for m in today_m["monsters"]:
			if bool(m.get("boss", false)):
				boss_kind = str(m["kind"])
		var seen := {}
		var before := ""
		var times: Array = []
		# (VISITS at least, and on till every laying has been laid and looked at, MOST at most)
		var v := -1
		while v + 1 < MOST and (v + 1 < VISITS or seen.size() < (all[f] as Array).size()):
			v += 1
			var ms := await _visit(f)
			times.append(ms)
			var where := "floor%d" % f
			var nm: String = NewFloor.pick.get(where, "")
			seen[nm] = int(seen.get(nm, 0)) + 1
			var files: String = Main.files_of(where)
			var look: String = M.look.place if M.look != null else ""
			var L: Dictionary = _json("res://assets/%s/layout.json" % nm)
			var w: int = M.map.w
			var hh: int = M.map.h
			var problems := []
			if files != nm or look != Main.look_of(where) or not look.begins_with(nm) or M.dir_of(where) != "res://assets/" + nm:
				problems.append("its files %s, its look %s" % [files, look])
			if _hash(M.map.tiles) != _hash(_laid(nm)):
				problems.append("the map not its laying's")
			if nm == before:
				problems.append("the same laying as the visit before")
			if not M.map.walkable(int(floor(h.world.x)), int(floor(h.world.y))):
				problems.append("he is set down off the ground at %.1f,%.1f" % [h.world.x, h.world.y])
			# (every door and gate as if open, and the ways out)
			var walk: PackedByteArray = M.map.walk.duplicate()
			for d in M.map.doors:
				for i in d["way"]:
					walk[int(i)] = 1
			var ways = L.get("ways")
			if ways is Dictionary:
				for k in ["exit", "cave"]:
					if ways.get(k) is Dictionary:
						for i in ways[k].get("tiles", []):
							walk[int(i)] = 1
			# (floor 2's cell row: each cell's door, which bangs open as he comes, as if open)
			var cr = L.get("cellRow")
			if cr is Dictionary:
				for c in cr.get("cells", []):
					var cd = c.get("door")
					if cd is Array and cd.size() >= 2:
						walk[int(cd[1]) * w + int(cd[0])] = 1
			# (the open floors: each stronghold's doorway, its two tiles, open as its door is once its words are burned (holds.gd))
			var HD = _json("res://assets/%s/holds.json" % nm) if Packed.has("res://assets/%s/holds.json" % nm) else null
			var holds_l: Array = HD.get("holds", []) if HD is Dictionary else []
			for q in holds_l:
				for x in [int(q["gx"]) - 1, int(q["gx"])]:
					walk[int(q["gy"]) * w + x] = 1
			var got := _dist(walk, w, hh,Vector2i(int(floor(h.world.x)), int(floor(h.world.y))))
			# (through each stronghold's gate into its hall, set down where he comes in (holds.gd); what is reached so is reached)
			var hold_in: Array = []
			for q in holds_l:
				var at := _near(got, w, hh, Vector2(float(q["gx"]), float(q["gy"]) + 0.5), 1)
				hold_in.append(at)
				if at:
					var g2 := _dist(walk, w, hh, Vector2i(int(floor(float(q["entry"]["x"]))), int(floor(float(q["entry"]["y"])))))
					for i in g2.size():
						if g2[i] >= 0 and got[i] < 0:
							got[i] = g2[i]
			var fixed := []
			# (the fixed pieces: there, and reached)
			var bosses: Array = M._monsters.list.filter(func(o): return is_instance_valid(o) and o.boss)
			if bosses.size() != 1 or bosses[0].kind != boss_kind:
				problems.append("the boss: %s (today's %s)" % [bosses.map(func(o): return o.kind), boss_kind])
			elif f == 10:
				# (the Colossus stands in the water off his stone's back edge, not on ground: by his stone)
				fixed.append("the %s by his stone" % boss_kind)
				if bosses[0].world.distance_to(Vector2(float(L["stone"]["cx"]), float(L["stone"]["cy"]))) > 16.0:
					problems.append("the boss not by his stone")
			else:
				fixed.append("the %s" % boss_kind)
				if not _near(got, w, hh, bosses[0].world, 3):
					problems.append("the boss out of reach")
			if not _near(got, w, hh, _v(L["boss"]), 3):
				problems.append("the boss's point out of reach")
			# (floor 10: the stone is an island of its own, reached by the landing that carries him across (act1/stone.gd); what is
			# reached from where he is set down on its jetty is reached too)
			var got_stone := PackedInt32Array()
			if f == 10:
				var S0 := Vector2(float(L["stone"]["cx"]), float(L["stone"]["cy"]))
				var set_down := Stone.stone_to_world(S0, Stone.STONE["w"] / 2.0, Stone.STONE["d"] + Stone.JETTY["in"])
				got_stone = _dist(walk, w, hh, Vector2i(int(floor(set_down.x)), int(floor(set_down.y))))
			var k := 0
			for s in L.get("stairs", []):
				if not _near(got, w, hh, _v(s) + Vector2(0.5, 0.5), 2):
					problems.append("the stairwell's place %d out of reach" % k)
				k += 1
			if k > 0:
				fixed.append("%d stairwell places" % k)
			if L.get("waypoint") != null:
				fixed.append("the waypoint")
				if not _near(got, w, hh, _v(L["waypoint"]), 2):
					problems.append("the waypoint out of reach")
			for lv in L.get("levers", []):
				if not _near(got, w, hh, _v(lv) + Vector2(0.5, 0.5), 1):
					problems.append("a lever out of reach at %s,%s" % [lv["x"], lv["y"]])
			if not (L.get("levers", []) as Array).is_empty():
				fixed.append("%d levers" % (L["levers"] as Array).size())
			if f == 1:
				if L.get("body") == null or not _near(got, w, hh, _v(L["body"]), 2):
					problems.append("the fallen wordsmith missing or out of reach")
				else:
					fixed.append("the fallen wordsmith")
				var gate: Dictionary = _json("res://assets/%s/gate.json" % nm)
				if not _near(got, w, hh, _v(gate["hero"]), 1):
					problems.append("the gate up to the town out of reach")
				else:
					fixed.append("the gate up to town")
			if f == 2:
				if L.get("cellRow") == null:
					problems.append("no cell row")
				else:
					fixed.append("the cell row")
				var tk_script = load("res://scripts/turnkey.gd")
				var turnkey: Array = M._monsters.list.filter(func(o): return is_instance_valid(o) and o.h2 != null and o.h2.get_script() == tk_script)
				if turnkey.size() != 1:
					problems.append("the turnkey: %d" % turnkey.size())
				else:
					fixed.append("the turnkey")
					if not _near(got, w, hh, turnkey[0].world, 2):
						problems.append("the turnkey out of reach")
			if f == 3:
				var stoker: Array = M._monsters.list.filter(func(o): return is_instance_valid(o) and o.kind == "stoker")
				if stoker.size() != 1 or L.get("furnace") == null or L.get("arena") == null:
					problems.append("the Stoker %d, furnace %s, arena %s" % [stoker.size(), L.get("furnace") != null, L.get("arena") != null])
				else:
					fixed.append("the Stoker, his arena and the furnace")
					if not _near(got, w, hh, stoker[0].world, 2) or not _near(got, w, hh, _v(L["arena"]["crank"]), 2):
						problems.append("the Stoker or his crank out of reach")
				if ways is Dictionary and ways.get("exit") is Dictionary:
					var any := false
					for i in ways["exit"].get("tiles", []):
						if got[int(i)] >= 0:
							any = true
					if not any:
						problems.append("the door out the back out of reach")
					else:
						fixed.append("the door out the back")
			# (the set pieces' rooms, each reached: the room that locks, the lever's gated room, the breach's two, the temple's)
			for r in L["rooms"]:
				var set := ""
				if bool(r.get("locks", false)):
					set = "the room that locks"
				elif bool(r.get("gated", false)):
					set = "the lever's gated room"
				elif r.has("breach"):
					set = "the breach's %s" % r["breach"]
				elif bool(r.get("temple", false)):
					set = "a room of the temple"
				if set != "" and not _room_reached(got, w, r):
					problems.append("%s out of reach (room %d)" % [set, int(r["id"])])
			if f == 4 or f == 5:
				var locks := (L["rooms"] as Array).filter(func(r): return bool(r.get("locks", false))).size()
				if locks < 1:
					problems.append("no room that locks")
				else:
					fixed.append("the room that locks")
			if f == 4:
				var B = L.get("breach")
				if not (B is Dictionary) or M.breach == null:
					problems.append("the diggers' breach: in the file %s, laid %s" % [B is Dictionary, M.breach != null])
				else:
					fixed.append("the diggers' breach and its pass-by and gallery")
					if not _near(got, w, hh, Vector2(float(B["mouth"][0]) + 1.5, float(B["mouth"][1]) + 0.5), 1):
						problems.append("the breach's mouth out of reach")
					if not _near(got, w, hh, Vector2(float(B["box"][0]) + 0.5, float(B["box"][1]) + 0.5), 1):
						problems.append("the miners' strongbox out of reach")
					elif (M.breach.box_prop as Dictionary).is_empty():
						problems.append("the miners' strongbox not its chest")
					else:
						fixed.append("the miners' strongbox")
					if M.breach.fm_m == null or not is_instance_valid(M.breach.fm_m):
						problems.append("no lesser fleshmancer at the heap")
					elif not _near(got, w, hh, M.breach.fm_m.world, 2):
						problems.append("the lesser fleshmancer out of reach")
					else:
						fixed.append("the lesser fleshmancer at his heap")
				if ways is Dictionary and ways.get("cave") is Dictionary:
					var any := false
					for i in ways["cave"].get("tiles", []):
						if got[int(i)] >= 0:
							any = true
					if not any:
						problems.append("the cave out of the boss's hall out of reach")
					else:
						fixed.append("the cave out")
				else:
					problems.append("no cave out of the boss's hall")
			if f == 5:
				if M.temple == null or L.get("temple") == null:
					problems.append("no temple door")
				else:
					var td := -1
					var any := false
					for d in M.map.doors:
						if str(d.get("kind", "")) == "templedoor":
							td += 1
							for i in d["way"]:
								if got[int(i)] >= 0:
									any = true
					if td < 0 or not any:
						problems.append("the temple's door missing or out of reach")
					else:
						fixed.append("the temple's chained door (%d keys)" % int(L["temple"].get("need", 0)))
					var rooms_t := (L["rooms"] as Array).filter(func(r): return bool(r.get("temple", false))).size()
					fixed.append("the cult's temple, %d rooms" % rooms_t)
				var kg = L.get("keyGate")
				if not (kg is Dictionary) or M.key_gate == null or (M.key_gate.two as Dictionary).size() != 2:
					problems.append("the keybearers: their ground %s, at the door %s" % [kg is Dictionary, M.key_gate.two.keys() if M.key_gate != null else "none"])
				else:
					for k2 in ["knife", "flame", "mid"]:
						if not _near(got, w, hh, _v(kg[k2]), 1):
							problems.append("the keybearers' %s spot out of reach" % k2)
					for k2 in M.key_gate.two:
						var kb = M.key_gate.two[k2]
						if not _near(got, w, hh, kb.world, 2) or kb.world.distance_to(M.key_gate.spot(k2)) > 1.5:
							problems.append("the %s off his spot or out of reach at %.1f,%.1f" % [k2, kb.world.x, kb.world.y])
					fixed.append("the two keybearers on their ground")
				var heaps = L.get("heaps")
				if not (heaps is Array) or (heaps as Array).is_empty():
					problems.append("no bone heaps")
				else:
					for q in heaps:
						if not _near(got, w, hh, _v(q), 2):
							problems.append("a bone heap out of reach at %s,%s" % [q["x"], q["y"]])
					fixed.append("%d bone heaps" % (heaps as Array).size())
				if ways is Dictionary and ways.get("shaft") is Dictionary:
					if not _near(got, w, hh, _v(ways["shaft"]) + Vector2(0.5, 0.5), 2):
						problems.append("the cage up the shaft out of reach")
					else:
						fixed.append("the cage up the shaft")
				else:
					problems.append("no shaft")
			if f == 10:
				_fen(L, nm, got, got_stone, w, hh, problems, fixed)
				# (reached on the ground or on the stone)
				for i in got.size():
					if got[i] < 0 and got_stone[i] >= 0:
						got[i] = got_stone[i]
			if f >= 6:
				_open_checks(f, nm, L, got, w, hh, fixed, problems)
			if f == 8:
				var land: Dictionary = _json("res://assets/%s/land.json" % nm)
				var areas: Array = land.get("areas", [])
				var hollow := -1
				for i in areas.size():
					if str(areas[i]["role"]) == "lair":
						hollow = i
				if hollow < 0 or not _near(got, w, hh, _v(areas[hollow]["blob"]), 2):
					problems.append("the second hollow missing or out of reach")
				else:
					fixed.append("the second hollow")
				var bj: Dictionary = _json("res://assets/%s/boss.json" % nm)
				if str(bj.get("kind", "")) != boss_kind or bosses.size() != 1 or bosses[0].world.distance_to(_v(bj["area"])) > float(bj["area"]["rx"]) + 2.0:
					problems.append("the boss's ground: %s, he at %s" % [bj.get("kind"), bosses[0].world if bosses.size() == 1 else "?"])
				else:
					fixed.append("the %s in his ground (%sx%s)" % [boss_kind, bj["area"]["rx"], bj["area"]["ry"]])
				var HQ: Dictionary = _json("res://assets/%s/holds.json" % nm)
				for q in HQ["holds"]:
					var qn := int(q["n"])
					var spots := {"gate's foot": Vector2(float(q["gx"]) + 0.5, float(q["gy"]) + 0.5), "altar": _v(q["altar"])}
					for gi in (q["guards"] as Array).size():
						spots["guard %d's place" % gi] = _v(q["guards"][gi])
					if int(q.get("yard", -1)) >= 0 and int(q["yard"]) < areas.size():
						spots["yard"] = _v(areas[int(q["yard"])]["blob"])
					for sk in spots:
						if not _near(got, w, hh, spots[sk], 2):
							problems.append("stronghold %d's %s out of reach" % [qn, sk])
					# (through its gate: its hall, from where he comes in to where its fight stands)
					var hall_walk: PackedByteArray = M.map.walk.duplicate()
					var hall := _dist(hall_walk, w, hh, Vector2i(int(floor(float(q["entry"]["x"]))), int(floor(float(q["entry"]["y"])))))
					if not _near(hall, w, hh, _v(q["fight"]), 1):
						problems.append("stronghold %d's hall: its fight out of reach from where he comes in" % qn)
					else:
						fixed.append("stronghold %d (its gate's foot, altar, guards, yard, and its hall through its gate)" % qn)
			if f >= 6 and ms > LAID_MS:
				problems.append("laid in %d ms (at most %d)" % [ms, LAID_MS])
			if f == 9:
				var land: Dictionary = _json("res://assets/%s/land.json" % nm)
				var areas: Array = land.get("areas", [])
				var home := {}
				for role in [["lair", "warchief", "the chieftain's camp"], ["side", "mistwolf", "the mist wolf's glade"]]:
					var last := -1
					for i in areas.size():
						if str(areas[i]["role"]) == role[0]:
							last = i
					if last < 0:
						problems.append("no %s" % role[2])
						continue
					var b: Dictionary = areas[last]["blob"]
					if not _near(got, w, hh, Vector2(float(b["x"]), float(b["y"])), 2):
						problems.append("%s out of reach" % role[2])
					var them: Array = M._monsters.list.filter(func(o): return is_instance_valid(o) and o.kind == role[1])
					if them.size() != 1:
						problems.append("the %s: %d" % [role[1], them.size()])
					elif not _near(got, w, hh, them[0].world, 2):
						problems.append("the %s out of reach" % role[1])
					elif _blob(b, them[0].world) > 1.4:
						problems.append("the %s not in %s" % [role[1], role[2]])
					else:
						fixed.append("%s with the %s in it" % [role[2], "troll chieftain" if role[1] == "warchief" else "mist wolf"])
				if holds_l.is_empty():
					problems.append("no stronghold")
				for i in holds_l.size():
					var q: Dictionary = holds_l[i]
					var bad0 := problems.size()
					if not hold_in[i]:
						problems.append("stronghold %d's gate out of reach" % int(q["n"]))
					if not _near(got, w, hh, _v(q["altar"]), 1):
						problems.append("stronghold %d's altar out of reach" % int(q["n"]))
					for g in q["guards"]:
						if not _near(got, w, hh, _v(g), 1):
							problems.append("stronghold %d's guards' place out of reach" % int(q["n"]))
					if not _room_reached(got, w, L["rooms"][int(q["yard"])]):
						problems.append("stronghold %d's yard out of reach" % int(q["n"]))
					if not _near(got, w, hh, _v(q["entry"]), 1) or not _near(got, w, hh, _v(q["fight"]), 1):
						problems.append("stronghold %d's hall: its fight out of reach from where he comes in" % int(q["n"]))
					if problems.size() == bad0:
						fixed.append("stronghold %d (its gate, altar, guards, yard; its hall to its fight)" % int(q["n"]))
			# (no chest out of reach; no monster)
			var chests := 0
			for p in L.get("props", []):
				if str(p["kind"]) == "chest":
					chests += 1
					if not _near(got, w, hh, Vector2(float(p["tx"]) + 0.5, float(p["ty"]) + 0.5), 1):
						problems.append("a chest out of reach at %s,%s" % [p["tx"], p["ty"]])
			# (floor 2's: those held in the cell row's cells till he comes (their doors bang open) and the wall climbers on the
			# courtyards' outer walls (they come over to him) stand off the walk; each within 3 tiles of ground he reaches)
			var away := 0
			var come := 0
			var away_of := {}
			for o in M._monsters.list:
				if not is_instance_valid(o) or o.dead:
					continue
				# (floor 10's Colossus stands in the water by his stone: looked at above)
				if f == 10 and o.boss:
					continue
				var held: bool = o.held_in or o.kind == "climber"
				if held:
					come += 1
				if not _near(got, w, hh, o.world, 3 if held else 1):
					away += 1
					var at := "%s at %d,%d" % [o.kind, int(o.world.x), int(o.world.y)]
					away_of[at] = int(away_of.get(at, 0)) + 1
			if away > 0:
				problems.append("%d monsters out of reach (%s)" % [away, ", ".join(away_of.keys().slice(0, 8))])
			if come > 0:
				fixed.append("%d held in cells or on the walls till he comes, each by ground he reaches" % come)
			_line(problems.is_empty(), "switch on, floor %d visit %d: %s (%dx%d), laid in %d ms; there and reached: %s; %d chests reached, every monster reached%s" % [f, v + 1, nm, w, hh, ms,
				", ".join(fixed), chests, "" if problems.is_empty() else ": NOT: %s" % "; ".join(problems)])
			before = nm
			if nm != TODAY[f] and not shot_of.has(f):
				shot_of[f] = nm
		_line(seen.size() == (all[f] as Array).size(), "floor %d over %d visits: all %d layings (%s); laid in %s ms" % [f, v + 1, seen.size(), str(seen), str(times)])

	# 4. THE SAME WHILE HE IS ON IT, AND IN THE SAVE (each floor looked at)
	for f in floors:
		var where := "floor%d" % f
		await _visit(f)
		var nm1: String = NewFloor.pick.get(where, "")
		await M._wait(2.0)
		var run_d: Dictionary = Save.run_of(M)
		var vis = run_d.get("visit", {})
		_line(nm1 != "" and NewFloor.pick.get(where, "") == nm1 and Main.files_of(where) == nm1 and vis is Dictionary and str(vis.get("layout", "")) == nm1 and str(vis.get("place", "")) == where,
			"floor %d a while on it: still %s; the save's visit %s" % [f, Main.files_of(where), str(vis)])
		# (a game brought back onto the floor: the save's visit kept, the floor laid again)
		M.go_to("town", "start")
		await M._wait(1.5)
		M.visit_keep = {"place": where, "seed": int(vis.get("seed", -1)), "layout": str(vis.get("layout", ""))}
		# (as the game brought back is laid: straight onto the floor, the kept visit good for that place)
		NewFloor.last[where] = nm1
		await _visit(f)
		_line(NewFloor.pick.get(where, "") == nm1 and M.visit_seed == int(vis.get("seed", -1)) and _hash(M.map.tiles) == _hash(_laid(nm1)),
			"a game brought back onto floor %d: laid as before, %s, the visit's number %d" % [f, NewFloor.pick.get(where, ""), M.visit_seed])

	# 5. PICTURES
	if dir != "":
		for f in floors:
			if not shot_of.has(f):
				continue
			var tries := 0
			while tries < 12:
				await _visit(f)
				if NewFloor.pick.get("floor%d" % f, "") == shot_of[f]:
					break
				tries += 1
			await _shot(dir, "floor%d_new" % f)
	NewFloor.on = asked == "1"
	print("NEWFLOOR %d of %d OK%s" % [n - bad.size(), n, "" if bad.is_empty() else "; WRONG: %s" % [bad]])


## FLOOR 10, THE SUNKEN FEN: the landing reached, and from where it sets him down on the jetty the stone's middle, its far corners
## and the jetty's end, and the way on; the sunken shrine (the side area grown last); each stronghold's gate, altar and guards, and
## through its hall from where he comes in to where its fight stands; THE FEN'S WALKWAYS REMADE, the laying's own, laid.
func _fen(L: Dictionary, nm: String, got: PackedInt32Array, got_stone: PackedInt32Array, w: int, hh: int, problems: Array, fixed: Array) -> void:
	var S0 := Vector2(float(L["stone"]["cx"]), float(L["stone"]["cy"]))
	if not _near(got, w, hh, _v(L["landing"]), 1):
		problems.append("the landing out of reach")
	else:
		fixed.append("the landing")
	var stone_ok := true
	for q in [[Stone.STONE["w"] / 2.0, Stone.STONE["d"] / 2.0, "the stone's middle"], [1.0, 1.0, "the stone's far corner"],
			[Stone.STONE["w"] - 1.0, 1.0, "the stone's other far corner"], [Stone.STONE["w"] / 2.0, Stone.STONE["d"] + Stone.JETTY["out"], "the jetty's end"]]:
		if not _near(got_stone, w, hh, Stone.stone_to_world(S0, float(q[0]), float(q[1])), 1):
			problems.append("%s out of reach from the jetty" % q[2])
			stone_ok = false
	if stone_ok:
		fixed.append("the stone's middle, far corners and jetty's end")
	var on = (L["ways"] as Dictionary).get("onward")
	if not (on is Dictionary) or not _near(got_stone, w, hh, _v(on), 2):
		problems.append("the way on out of reach from the stone")
	else:
		fixed.append("the way on")
	var WW: Dictionary = _json("res://assets/%s/walkways.json" % nm)
	var sides: Array = (WW["areas"] as Array).filter(func(a): return str(a["role"]) == "side")
	if sides.is_empty() or not _near(got, w, hh, _v(sides[-1]["blob"]), 2):
		problems.append("the sunken shrine out of reach")
	else:
		fixed.append("the sunken shrine")
	var H: Dictionary = _json("res://assets/%s/holds.json" % nm)
	for hd in H["holds"]:
		var k := int(hd["n"])
		var bits := []
		if not _near(got, w, hh, Vector2(float(hd["gx"]) + 0.5, float(hd["gy"]) + 1.5), 2):
			bits.append("its gate's foot")
		if not _near(got, w, hh, _v(hd["altar"]), 2):
			bits.append("its altar")
		for g in hd["guards"]:
			if not _near(got, w, hh, _v(g), 2):
				bits.append("a guard's place")
		# (its hall: from where he comes in to where its fight stands, on the hall's own ground as laid)
		var e := _v(hd["entry"])
		var in_hall := _dist(M.map.walk, w, hh, Vector2i(int(floor(e.x)), int(floor(e.y))))
		if not _near(in_hall, w, hh, _v(hd["fight"]), 1):
			bits.append("its fight from where he comes into its hall")
		if bits.is_empty():
			fixed.append("stronghold %d (gate, altar, %d guards, its hall)" % [k, (hd["guards"] as Array).size()])
		else:
			problems.append("stronghold %d: %s out of reach" % [k, ", ".join(bits)])
	var Wy = M.map.walkways
	var dressed = null
	if M.look != null and M.look.flat_layer != null:
		for c in M.look.flat_layer.get_children():
			if c is F10Walk:
				dressed = c
	# (floor 10 painted anew draws them itself: fen_anew.gd)
	var own: bool = M.prison_anew != null
	if Wy == null or (Wy.walks as Array).size() != (WW["walks"] as Array).size() or (not own and (dressed == null or dressed.sprites.size() != (WW["walks"] as Array).size())):
		problems.append("its walkways not laid (%s)" % ("none" if Wy == null else "%d of %d, %d pictures" % [(Wy.walks as Array).size(), (WW["walks"] as Array).size(), dressed.sprites.size() if dressed != null else 0]))
	else:
		fixed.append("its own %d walkways, %.0f tiles wide, their pictures laid" % [(Wy.walks as Array).size(), float(WW["width"])])


## A picture from a room on the way about two fifths along, the monsters held still.
func _shot(dir: String, name: String) -> void:
	var walk: PackedByteArray = M.map.walk.duplicate()
	for d in M.map.doors:
		for i in d["way"]:
			walk[int(i)] = 1
	var got := _dist(walk, M.map.w, M.map.h, Vector2i(int(floor(h.world.x)), int(floor(h.world.y))))
	var L: Dictionary = _json(M.dir_of(M.place) + "/layout.json")
	var bp := _v(L["boss"])
	var all := -1
	for dy in range(-3, 4):
		for dx in range(-3, 4):
			var t: int = (int(bp.y) + dy) * M.map.w + int(bp.x) + dx
			if t >= 0 and t < got.size() and got[t] >= 0 and (all < 0 or got[t] < all):
				all = got[t]
	var best: Vector2 = h.world
	var bd := 1e9
	for r in M.map.rooms:
		if r["kind"] == "boss" or r["kind"] == "start" or int(r["w"]) < 9:
			continue
		var c := Vector2(float(r["x"]) + float(r["w"]) / 2.0, float(r["y"]) + float(r["h"]) / 2.0)
		var t: int = int(c.y) * M.map.w + int(c.x)
		if t < 0 or t >= got.size() or got[t] < 0:
			continue
		var d := absf(float(got[t]) - 0.4 * all)
		if d < bd:
			bd = d
			best = c
	h.world = M._free_near(best)
	h._place()
	M._monsters.process_mode = Node.PROCESS_MODE_DISABLED
	await M._wait(1.4)
	if M._inv != null and M._inv.visible:
		M._inv.toggle()
	M._hud.card = {}
	M._hud.floor_card = {}
	M.guide._speak = {}
	await M._wait(0.1)
	await M._snap("%s/%s.png" % [dir, name])
	print("NEWFLOOR picture %s/%s.png (%s) at %.1f,%.1f" % [dir, name, NewFloor.pick.get(M.place, ""), h.world.x, h.world.y])
	M._monsters.process_mode = Node.PROCESS_MODE_INHERIT


## THE PACKING'S PIXEL COMPARE (`--nfsame=<dir>`): every laying of each floor (today's too) laid by its own visit kept, the hero set
## down at its way in and at four rooms along its list, a picture at each after the same frames: <dir>/<laying>_<k>.png. The same
## pictures before and after packing are the floor looking the same.
func _same_shots(floors: Array, dir: String) -> void:
	NewFloor.on = true
	for f in floors:
		var where := "floor%d" % f
		for nm in NewFloor.layings(TODAY[f]):
			if M.place != "town":
				M.go_to("town", "start")
				await M._wait(1.5)
			M.visit_keep = {"place": where, "seed": 4242, "layout": nm}
			NewFloor.last.erase(where)
			while M._going:
				await M._wait(0.1)
			M._build(where, "start")
			M._arrived()
			# (only the place: the monsters held still and not drawn, nor the screen's own pieces, so that nothing but its look is
			# pictured)
			M._monsters.process_mode = Node.PROCESS_MODE_DISABLED
			for o in M._monsters.list:
				if is_instance_valid(o) and o is CanvasItem:
					o.visible = false
			M._hud.visible = false
			if M._mini != null:
				M._mini.visible = false
			await M._wait(1.0)
			var ok: bool = NewFloor.pick.get(where, "") == nm
			var spots: Array = [h.world]
			var rooms: Array = M.map.rooms
			for k in 4:
				var r: Dictionary = rooms[int((k + 0.5) * rooms.size() / 4.0)]
				spots.append(M._free_near(Vector2(float(r["x"]) + float(r["w"]) / 2.0, float(r["y"]) + float(r["h"]) / 2.0)))
			for k in spots.size():
				h.world = spots[k]
				h._place()
				await M._wait(0.6)
				if M._inv != null and M._inv.visible:
					M._inv.toggle()
				M._hud.card = {}
				M._hud.floor_card = {}
				M.guide._speak = {}
				await M._wait(0.1)
				await M._snap("%s/%s_%d.png" % [dir, nm, k])
			M._monsters.process_mode = Node.PROCESS_MODE_INHERIT
			M._hud.visible = true
			if M._mini != null:
				M._mini.visible = true
			print("NFSAME %s %s laid %s" % [nm, "OK" if ok else "WRONG", NewFloor.pick.get(where, "")])
	NewFloor.on = false


## THE OPEN FLOORS (6 to 10): a laying's strongholds (its holds.json; [] where none).
func _holds_of(nm: String) -> Array:
	var H = _json("res://assets/%s/holds.json" % nm) if Packed.has("res://assets/%s/holds.json" % nm) else null
	return H.get("holds", []) if H is Dictionary else []


## Every picture a recorded look names (its sheets, its ground's blocks, its sky, the lookouts' views): each to be there, as it is or
## packed.
func _look_pics(nm: String) -> Array:
	var out := []
	var D = _json("res://assets/looks/%s.json" % nm) if Packed.has("res://assets/looks/%s.json" % nm) else null
	if not (D is Dictionary) or int(D.get("format", 1)) != 2:
		return out
	for sh in D.get("sheets", []):
		out.append("res://assets/looks/" + str(sh))
	for b in (D.get("blocks", {}) as Dictionary).get("list", []):
		out.append("res://assets/looks/" + str(b[2]))
	var S = D.get("sky")
	if S is Dictionary:
		out.append("res://assets/looks/" + str(S["pic"]))
		if S.get("town") is Dictionary:
			out.append("res://assets/looks/" + str(S["town"]["pic"]))
		for v in S.get("views", []):
			out.append("res://assets/looks/" + str(v["pic"]))
			if v.has("mist"):
				out.append("res://assets/looks/" + str(v["mist"]))
	return out


## The open floor's own pieces as a laying's files have them: its strongholds, its land's kind and own places, its boss's ground, the
## lookouts' views in its look.
func _open_pieces(nm: String) -> Dictionary:
	var land = _json("res://assets/%s/land.json" % nm) if Packed.has("res://assets/%s/land.json" % nm) else null
	# (today's Ledge Road shown with its lookouts dressed, main.gd look_of: its look floor7v3_lookouts; a laying's has only that look)
	var ln := nm + "_lookouts" if Packed.has("res://assets/looks/%s_lookouts.json" % nm) else nm
	var look = _json("res://assets/looks/%s.json" % ln) if Packed.has("res://assets/looks/%s.json" % ln) else null
	var sky = look.get("sky") if look is Dictionary else null
	return {"holds": _holds_of(nm).size(), "land": str(land.get("kind", "")) if land is Dictionary else "",
		"quarry": (land.get("quarry", {}) as Dictionary).keys() if land is Dictionary and land.get("quarry") is Dictionary else [],
		"bossGround": Packed.has("res://assets/%s/boss.json" % nm), "sky": sky is Dictionary,
		"views": (sky.get("views", []) as Array).size() if sky is Dictionary else 0}


## THE OPEN FLOORS (6 to 10), in the game: the laying's strongholds laid (each its gate's foot and its altar reached, its hall's look
## there), its boss's ground, floor 6's carvers' floor (the Foreman in it), spoil pit and lookout reached, floor 7's sky and its three
## lookouts' views.
func _open_checks(f: int, nm: String, L: Dictionary, got: PackedInt32Array, w: int, hh: int, fixed: Array, problems: Array) -> void:
	var holds := _holds_of(nm)
	var H = M.quest610.holds if M.quest610 != null else null
	if holds.size() != _holds_of(TODAY[f]).size():
		problems.append("%d strongholds (today's %d)" % [holds.size(), _holds_of(TODAY[f]).size()])
	elif not holds.is_empty() and (H == null or not ("data" in H) or (H.data.get("holds", []) as Array).size() != holds.size() or str(H.data["holds"][0].get("gx")) != str(holds[0].get("gx"))):
		problems.append("the strongholds laid are not the laying's")
	else:
		for q in holds:
			if not _near(got, w, hh, Vector2(float(q["gx"]), float(q["gy"]) + 0.5), 2) and not _near(got, w, hh, Vector2(float(q["gx"]), float(q["gy"]) - 0.5), 2):
				problems.append("stronghold %d's gate out of reach" % int(q["n"]))
			if not _near(got, w, hh, _v(q["altar"]), 2):
				problems.append("stronghold %d's altar out of reach" % int(q["n"]))
			if not Look.has_look("%s_hold%d" % [nm, int(q["n"])]):
				problems.append("stronghold %d's hall has no look" % int(q["n"]))
		if not holds.is_empty():
			fixed.append("%d strongholds (their gates, altars and halls' looks)" % holds.size())
	if Packed.has("res://assets/%s/boss.json" % TODAY[f]):
		if BossGround.of(f).is_empty():
			problems.append("no boss's ground")
		else:
			fixed.append("the boss's ground")
	var land = M.map.land
	if f == 6:
		var Q: Dictionary = land.get("quarry", {}) if land is Dictionary else {}
		for k in ["carvers", "spoil", "lookout"]:
			var a := {}
			for x in land.get("areas", []) if land is Dictionary else []:
				if int(x["room"]) == int(Q.get(k, -1)):
					a = x
			if a.is_empty() or not _near(got, w, hh, Vector2(float(a["blob"]["x"]), float(a["blob"]["y"])), 3):
				problems.append("the quarry's %s missing or out of reach" % k)
		var foreman: Array = M._monsters.list.filter(func(o): return is_instance_valid(o) and str(o.get("carvers")) == "foreman")
		if foreman.size() != 1 or not _near(got, w, hh, foreman[0].world, 2):
			problems.append("the Foreman: %d, reached %s" % [foreman.size(), foreman.size() == 1 and _near(got, w, hh, foreman[0].world, 2)])
		else:
			fixed.append("the carvers' floor and the Foreman in it, the spoil pit, the quarry's lookout")
	if f == 7:
		var sky = M.look._sky_node if M.look != null else null
		# (THE LEDGE ROAD ANEW, ledge_anew.gd: it draws the same views itself, in the torn cloud; each is made here once)
		var solid = M.prison_anew if M.prison_anew != null and "_views" in M.prison_anew else null
		if solid != null:
			var seen: Array = (solid._views as Array).filter(func(v): return not v.has("town"))
			var made: Array = seen.filter(func(v):
				var s: Sprite2D = solid._view_of(v)
				var good: bool = s.texture != null and not s.texture.get_image().is_invisible()
				s.queue_free()
				return good)
			if seen.size() != 3 or made.size() != 3:
				problems.append("the torn cloud's three views: %d told, %d made" % [seen.size(), made.size()])
			else:
				fixed.append("the three lookouts' views of the town in the torn cloud")
		elif sky == null or (sky.views as Array).size() != 3 or (sky.view_tex as Array).any(func(t): return t == null):
			problems.append("the sky and its three lookouts' views: %s" % ("none" if sky == null else str((sky.views as Array).size())))
		else:
			fixed.append("the sky and the three lookouts' views of the town")
