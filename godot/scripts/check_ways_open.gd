## THE WAY STAYS OPEN (`--headless ... -- --only=waysopen [--floor=N] --shots=<dir>`; no pictures). Every floor 1 to 20, on every laying
## the game deals (new_floor.gd, those HELD_BACK left out), in every state its quests can be kept in as he comes back to it (STATES),
## laid by the game itself:
##   BACK: a trip home and down again by the waypoint. REOPENED: the app closed: the run as save.gd writes it, through JSON, read back,
##   in town, and down by the waypoint. FIRST: come down onto from the floor above (floor 1: its stairs, whole and caved in).
##   ENDLESS: an endless level laid on it.
## Then the walk grid is flooded from where he comes in (floor_map.gd walk; his body as wide as it is, `fits`; a step only as the rules of
## height let a body take it):
##   IN: to the boss (inside his hall, or within REACH tiles and in sight; floor 10 the causeway's end; floor 20 by the tower's stair).
##   OUT: the boss met and struck dead as the game has it, the way on let open; from where he stands to the way on; and to the waypoint.
## WHAT OPENS BY ITSELF COUNTS AS OPEN ONLY IF WHAT OPENS IT CAN BE REACHED: a lever's gate (its lever), floor 3's fire (the Stoker's
## place and the crank; the crank alone, the gear his), floor 5's temple (both keybearers). A barrel or an urn is broken; a portcullis
## of the Keep winds itself up. A word door is never open: what lies behind one only is named, NEEDS A WORD.
## And whatever the floor shows as open must be walked through: a door or gate at `want` 1 with all its way not walked is WRONG.
## A line a case, WRONG where he is shut in or out; the last, "WAYSOPEN: N cases, M wrong".
extends RefCounted

const NewFloor := preload("res://scripts/new_floor.gd")
const Packed := preload("res://scripts/packed.gd")
const SaveS := preload("res://scripts/save.gd")
const FloorMap := preload("res://scripts/floor_map.gd")
const Cine := preload("res://scripts/boss_cine.gd")
const REACH := 3.5

## {name: [where it is kept, {field: value}]}: "loot" loot.gd, "q610", "q11", "q16" the quests' own; one after another as he plays.
const STATES := {
	3: {"the task asked": ["loot", {"furnace": "asked"}], "the gear his": ["loot", {"furnace": "gear"}], "the crank turned": ["loot", {"furnace": "out"}], "the task done": ["loot", {"furnace": "done"}]},
	4: {"the stone found": ["loot", {"meld": "stone"}], "the stone given": ["loot", {"meld": "open"}]},
	5: {"the stone found": ["loot", {"meld": "stone"}], "the stone given": ["loot", {"meld": "open"}]},
	6: {"roll asked": ["q610", {"roll": "asked"}], "roll found": ["q610", {"roll": "found"}], "roll given": ["q610", {"roll": "given", "roll_taught": true}], "the mallet taken": ["loot", {"mallet_taken": true}]},
	7: {"feather asked": ["q610", {"feather": "asked"}], "feather got": ["q610", {"feather": "got"}], "feather given": ["q610", {"feather": "given"}], "roll given": ["q610", {"roll": "given", "roll_taught": true}]},
	8: {"roll asked": ["q610", {"roll": "asked"}], "roll given": ["q610", {"roll": "given", "roll_taught": true}], "pieces held": ["q610", {"pieces": 2, "dust": 3}]},
	9: {"roll asked": ["q610", {"roll": "asked"}], "roll given": ["q610", {"roll": "given", "roll_taught": true}], "pieces held": ["q610", {"pieces": 2, "dust": 3}]},
	10: {"roll given": ["q610", {"roll": "given", "roll_taught": true}], "the city seen": ["q610", {"city_seen": true, "pieces": 3}]},
	11: {"clapper asked": ["q11", {"clapper": "asked"}], "clapper got": ["q11", {"clapper": "got"}], "clapper given": ["q11", {"clapper": "given"}]},
	12: {"jar asked": ["q11", {"jar": "asked"}], "jar got": ["q11", {"jar": "got"}], "jar given": ["q11", {"jar": "given"}]},
	13: {"pages held": ["q11", {"pages": 2}], "clapper got": ["q11", {"clapper": "got"}]},
	14: {"jar got": ["q11", {"jar": "got"}], "clapper given": ["q11", {"clapper": "given"}]},
	15: {"jar given": ["q11", {"jar": "given"}], "clapper asked": ["q11", {"clapper": "asked"}], "clapper given": ["q11", {"clapper": "given"}]},
	16: {"bird asked": ["q16", {"bird": "asked"}], "court asked": ["q16", {"court": "asked"}], "bird mended": ["q16", {"bird": "mended"}]},
	17: {"bird asked": ["q16", {"bird": "asked", "bird_parts": 1}], "court given": ["q16", {"court": "given"}], "bird mended": ["q16", {"bird": "mended"}]},
	18: {"bird asked": ["q16", {"bird": "asked", "bird_parts": 3}], "captain's jar got": ["q16", {"captain_jar": "got"}], "captain's jar given": ["q16", {"captain_jar": "given"}]},
	19: {"bird asked": ["q16", {"bird": "asked", "bird_parts": 3}], "captain's jar got": ["q16", {"captain_jar": "got"}], "bird mended": ["q16", {"bird": "mended"}]},
	20: {"bird mended": ["q16", {"bird": "mended"}], "all given": ["q16", {"bird": "mended", "court": "given", "captain_jar": "given"}]},
}

var M
var h
var cases := 0
var wrong := 0
var opened := {}
var need: Array = []
## (where the run is, and whether the game stands still: a panel, a film; WS_WAYS_DBG=1 says so every ten seconds)
var where := ""


func _of(who: String):
	match who:
		"q610": return M.quest610
		"q11": return M.quest1115
		"q16": return M.quest1620
	return M.loot


func _frames(k: int) -> void:
	for i in k:
		await M.get_tree().process_frame


## A hero as the level select makes one for floor `f`, in the state `st`.
func _hero(f: int, st: Array) -> void:
	SaveS.restore_run(M, M.trial_run("warrior", f))
	for q in ["q610", "q11", "q16"]:
		var o = _of(q)
		if o != null:
			for k in {"q610": ["roll", "feather"], "q11": ["jar", "clapper"], "q16": ["bird", "court", "captain_jar"]}[q]:
				o.set(k, "")
	M.loot.furnace = ""
	M.loot.stairs_caved = f > 1
	M.in_endless = false
	M.loot.derive()
	if not st.is_empty():
		var o = _of(st[0])
		if o != null:
			for k in st[1]:
				o.set(k, st[1][k])


func _i(p: Vector2) -> int:
	return floori(p.y) * int(M.map.w) + floori(p.x)


func _p(i: int) -> Vector2:
	return Vector2(i % int(M.map.w) + 0.5, i / int(M.map.w) + 0.5)


## Every tile walked to from `from`, `opened` open.
func _flood(from: Vector2) -> Dictionary:
	var W: int = M.map.w
	var H: int = M.map.h
	var s := _i(from)
	# (he stands beside something solid now and then: from the nearest walked tile)
	if M.map.walk[s] == 0 and not opened.has(s):
		for d in [1, -1, W, -W]:
			if M.map.walk[s + d] != 0:
				s += d
				break
	var seen := {s: true}
	var q := PackedInt32Array([s])
	var k := 0
	while k < q.size():
		var c: int = q[k]
		k += 1
		var x := c % W
		var y := c / W
		for d in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
			var nx: int = x + d.x
			var ny: int = y + d.y
			if nx < 0 or ny < 0 or nx >= W or ny >= H:
				continue
			var j := ny * W + nx
			if seen.has(j):
				continue
			var o: bool = opened.has(j)
			if M.map.walk[j] == 0 and not o:
				continue
			if not (o or opened.has(c)) and not M._monsters.may_step(x, y, d.x, d.y):
				continue
			if not o and not _stands(nx, ny):
				continue
			seen[j] = true
			q.append(j)
	return seen


## Whether his body, as wide as it is, may stand somewhere on a tile (floor_map.gd fits: the walls' cut corners, the floor's fences).
func _stands(tx: int, ty: int) -> bool:
	for o in [Vector2(0.5, 0.5), Vector2(0.35, 0.5), Vector2(0.65, 0.5), Vector2(0.5, 0.35), Vector2(0.5, 0.65), Vector2(0.35, 0.35), Vector2(0.65, 0.65), Vector2(0.35, 0.65), Vector2(0.65, 0.35)]:
		if M.map.fits(tx + o.x, ty + o.y, h.RADIUS):
			return true
	return false


func _near(seen: Dictionary, at: Vector2, r: float) -> bool:
	for y in range(floori(at.y - r), floori(at.y + r) + 1):
		for x in range(floori(at.x - r), floori(at.x + r) + 1):
			if seen.has(y * int(M.map.w) + x) and Vector2(x + 0.5, y + 0.5).distance_to(at) <= r:
				return true
	return false


## The flood, and again with whatever it reached the opener of, till nothing more opens. `need`: what stays shut, and why.
func _reach(from: Vector2) -> Dictionary:
	opened = {}
	for p in M.map.props:
		if p["kind"] in ["barrel", "urn"] and p.get("solid", false):
			opened[int(p["ty"]) * int(M.map.w) + int(p["tx"])] = true
	if M.get("keep") != null and M.keep.get("ports") != null:
		for s in M.keep.ports:
			for t in M.keep.tiles_of(s):
				opened[int(t)] = true
	var seen := {}
	while true:
		seen = _flood(from)
		var had := opened.size()
		need = []
		for d in M.map.doors:
			var way: Array = d.get("way", d["tiles"])
			if way.all(func(t): return M.map.walk[int(t)] != 0 or opened.has(int(t))):
				continue
			var ok := false
			if d["kind"] == "gate" and int(d["want"]) == 0:
				for p in M.map.props:
					if p["kind"] != "lever" or int(p["state"]) != 0 or p.get("name", "") == "crank":
						continue
					var room := -1
					for l in M.map.levers:
						if int(l["x"]) == int(p["tx"]) and int(l["y"]) == int(p["ty"]):
							room = int(l["room"])
					ok = ok or ((room < 0 or room == int(d["room"])) and _near(seen, Vector2(p["x"], p["y"]), 1.5))
				if not ok:
					need.append("the gate of room %d (its lever not reached)" % int(d["room"]))
			elif M.furnace != null and not M.furnace.gone and is_same(M.furnace._door, d):
				var F = M.furnace
				var keeper: bool = F.step != "" or _near(seen, Vector2(M.map.arena["keeper"]["x"], M.map.arena["keeper"]["y"]), 2.5)
				ok = keeper and _near(seen, Vector2(F._crank["x"], F._crank["y"]), F.NEAR)
				if not ok:
					need.append("the fire (the Stoker reached %s, the crank %s)" % [keeper, _near(seen, Vector2(F._crank["x"], F._crank["y"]), F.NEAR)])
			elif M.temple != null and not M.temple.open and is_same(M.temple._door, d):
				var held := 0
				for m in M._monsters.list:
					if is_instance_valid(m) and m.kind in ["keyblade", "keyflame", "keybearer"] or (is_instance_valid(m) and str(m.kind).begins_with("key")):
						held += 1 if _near(seen, m.world, REACH) else 0
				ok = held >= int(M.temple.need)
				if not ok:
					need.append("the temple's door (%d of its keybearers reached)" % held)
			elif d["kind"] == "worddoor":
				need.append("A WORD, room %d (%s)" % [int(d["room"]), d.get("word", "")])
			elif d["kind"] == "door":
				ok = way.any(func(t): return M.map.walk[int(t)] != 0)
			if ok:
				for t in way:
					opened[int(t)] = true
		if opened.size() == had:
			break
	return seen


## Doors shown open that are not walked through.
func _false_doors() -> Array:
	var out: Array = []
	for d in M.map.doors:
		if int(d["want"]) == 1 and not (M.furnace != null and not M.furnace.gone and is_same(M.furnace._door, d)):
			if d.get("way", d["tiles"]).all(func(t): return M.map.walk[int(t)] == 0):
				out.append("%s of room %d stands open and is not walked" % [d["kind"], int(d["room"])])
	return out


func _bosses() -> Array:
	return M._monsters.list.filter(func(m): return is_instance_valid(m) and m.boss and not m.dead)


## The tile reached that is in to the boss: in his hall (his gate's room), or within REACH and in sight. -1: none.
func _to_boss(seen: Dictionary, b) -> int:
	for d in M.map.doors:
		if d["kind"] == "bossgate":
			var r: Dictionary = M.map.room(int(d["room"]))
			if FloorMap.in_room(r, b.world):
				var best := -1
				for i in seen:
					var p := _p(i)
					if FloorMap.in_room(r, p) and p.distance_to(Vector2(d["middle"]["x"], d["middle"]["y"])) > 3.5 and (best < 0 or p.distance_to(b.world) < _p(best).distance_to(b.world)):
						best = i
				return best
	var best := -1
	for i in seen:
		var dd: float = _p(i).distance_to(b.world)
		if dd <= REACH + 2.0 and (best < 0 or dd < _p(best).distance_to(b.world)) and M._monsters.sees(_p(i), b.world):
			best = i
	return best


func _way_on(seen: Dictionary) -> String:
	if M._stairs != null:
		if M._stairs.opened < 0:
			return "no stairwell opened"
		var st: Dictionary = M.map.stairs[M._stairs.opened]
		return "" if seen.has(_i(Vector2(float(st["x"]) + 0.5, float(st["y"]) + 0.5))) else "the stairwell's top step not reached"
	var w = M.ways
	if w == null:
		return "no way on"
	if w.state != "open":
		return "the way on never opened (%s, '%s')" % [w.way_kind(), w.state]
	var tiles: Array = []
	match w.way_kind():
		"exit", "cave":
			tiles = w._way_tiles()
		"shaft":
			tiles = [int(w._w["shaft"]["y"]) * int(M.map.w) + int(w._w["shaft"]["x"])]
		"onward":
			tiles = w.onward_tiles("takes")
		"plain":
			return "" if _near(seen, Vector2(float(w._w["onward"]["x"]), float(w._w["onward"]["y"])), 1.5) else "the way on's dais not reached"
	return "" if tiles.any(func(t): return seen.has(int(t))) else "the way on (%s) not reached" % w.way_kind()


func _case(tag: String, out_too: bool, st := []) -> void:
	where = tag
	var ms := Time.get_ticks_msec()
	cases += 1
	h = M.hero
	h.unhurt = true
	# (WS_WAYS_IN=1: the way in alone, minutes shorter)
	out_too = out_too and OS.get_environment("WS_WAYS_IN") != "1"
	await _frames(20)
	h.life = h.max_life
	var bad: Array = _false_doors()
	# (the state asked for is the state the floor was laid in: the save and the trip home have kept it)
	if not st.is_empty():
		var o = _of(st[0])
		for k in st[1]:
			if o == null or o.get(k) != st[1][k]:
				bad.append("NOT IN THE STATE ASKED FOR: %s is %s, not %s" % [k, o.get(k) if o != null else "nowhere", st[1][k]])
	var words: Array = []
	var from: Vector2 = h.world
	var seen := _reach(from)
	var tw = M.map.land.get("tower") if M.map.land is Dictionary else null
	var goal := Vector2.INF
	var B := _bosses()
	if B.is_empty():
		bad.append("no boss on the floor")
	elif M.map.stone != null:
		# (floor 10: carried over from the causeway's end, or from the landing)
		var G = M.map.f10gate
		var ends: Array = seen.keys().filter(func(i): return G.along(_p(i)) >= G.len - 1.3 and G.on_deck(_p(i), 0.0)) if G != null else ([1] if _near(seen, Vector2(M.map.landing["x"], M.map.landing["y"]), 1.0) else [])
		if ends.is_empty():
			bad.append("the way over to the stone not reached; shut: %s" % [need])
		else:
			goal = G.at(G.len - 0.4) if G != null else Vector2(M.map.landing["x"], M.map.landing["y"])
	else:
		if tw != null:
			# (act3/tower.gd TOWER `up`: within 1.75 tiles of its middle; a body may stand 0.15 off its tile's middle)
			if not _near(seen, Vector2(tw["stair"]["x"], tw["stair"]["y"]), 1.9):
				bad.append("the tower's stair not reached; shut: %s" % [need])
			else:
				seen = _reach(Vector2(tw["top"]["arrive"]["x"], tw["top"]["arrive"]["y"]))
		for b in B:
			var i := _to_boss(seen, b)
			if i < 0:
				bad.append("SHUT OUT: %s at %s not reached from %s (%d tiles walked); shut: %s" % [b.kind, b.world.snapped(Vector2(0.1, 0.1)), from.snapped(Vector2(0.1, 0.1)), seen.size(), need])
			else:
				goal = _p(i)
	words = need.filter(func(s): return str(s).begins_with("A WORD"))
	if tw == null and M.map.waypoint != null and not _near(seen, Vector2(M.map.waypoint["x"], M.map.waypoint["y"]), 1.6):
		bad.append("the waypoint home not reached from where he comes in")
	var said := "in"
	if out_too and goal != Vector2.INF and bad.is_empty():
		said = "in and out"
		h.world = goal
		var t := 0.0
		if M.map.stone != null:
			# (carried over; onto the stone, and he is met there)
			M.stone._armed = true
			while not M.stone.on_stone() and t < 8.0:
				await M.get_tree().process_frame
				t += M.get_process_delta_time()
			var on_it := Vector2(float(M.map.stone["cx"]), float(M.map.stone["cy"]))
			if not M.stone.on_stone():
				bad.append("not carried over to the stone from %s" % h.world)
			else:
				h.world = M._free_near(on_it)
			await M._wait(10.0)
			# (the Drowned Eye's entrance of the new fight is longer: to its end)
			t = 0.0
			while t < 15.0 and _bosses().any(func(b): return b.cine != null and is_instance_valid(b.cine)):
				await M.get_tree().process_frame
				t += M.get_process_delta_time()
			await M._wait(0.5)
		else:
			while t < 9.0 and (M._doors.intro_t > 0.0 or t < 0.5 or _bosses().any(func(b): return b.waits)):
				await M.get_tree().process_frame
				t += M.get_process_delta_time()
		for b in _bosses():
			await M._d_kill(b)
		t = 0.0
		while t < 25.0 and not ((M._stairs != null and M._stairs.t >= 3.5) or (M.ways != null and M.ways.state == "open")):
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
			for b in _bosses():
				b.waits = false
				b.hurt(1e9)
		await M._wait(1.5)
		seen = _reach(h.world)
		# (the tower's top: its trapdoor down again, and so the floor below)
		if tw != null and _near(seen, Vector2(float(tw["top"]["trap"]["x"]) + 0.5, float(tw["top"]["trap"]["y"]) + 0.5), 0.8):
			seen.merge(_reach(Vector2(tw["stair"]["back"]["x"], tw["stair"]["back"]["y"])))
		var on := _way_on(seen)
		if on != "":
			bad.append("SHUT IN: %s, from %s; bosses left %d; shut: %s" % [on, h.world.snapped(Vector2(0.1, 0.1)), _bosses().size(), need])
		bad.append_array(_false_doors())
	if not bad.is_empty():
		wrong += 1
	where = "after " + tag
	print("WAYSOPEN %s %s (%.0f s): %s%s" % ["OK" if bad.is_empty() else "WRONG", tag, (Time.get_ticks_msec() - ms) / 1000.0, said if bad.is_empty() else "; ".join(PackedStringArray(bad)), "" if words.is_empty() else " (sealed: %s)" % [words]])


func run(main, hero, _d: String) -> void:
	M = main
	h = hero
	Cine.BOSS_INTROS = false
	M.loot.taught = true
	var only: String = M._arg("floor")
	if OS.get_environment("WS_WAYS_DBG") == "1":
		_dbg()
	M.get_tree().process_frame.connect(_close)
	for f in range(1, 21):
		if only != "" and int(only) != f:
			continue
		var place := "floor%d" % f
		var base: String = M._files_today(place)
		for nm in NewFloor.layings(base):
			# (`--laying=<name>`: that one alone, so that a floor's can be asked side by side)
			if M._arg("laying") != "" and nm != M._arg("laying"):
				continue
			if NewFloor.HELD_BACK.has(nm):
				continue
			OS.set_environment("WS_LAYING", nm)
			var st: Dictionary = {"nothing begun": []}
			st.merge(STATES.get(f, {}))
			# come down onto
			_hero(f, [])
			await M.go_to(place, "down" if f > 1 else "stairs")
			await _case("%s, FIRST, nothing begun" % nm, true)
			if f == 1:
				_hero(f, [])
				M.loot.stairs_caved = true
				await M.go_to(place, "stairs")
				await _case("%s, FIRST, the stairs caved in" % nm, true)
			for s in st:
				_hero(f, st[s])
				if f == 1:
					M.loot.stairs_caved = true
				await M.go_to("town", "start")
				M.go_warp(place)
				# (the way out in every state on today's laying; on the others with nothing begun)
				await _case("%s, BACK, %s" % [nm, s], nm == base or st[s].is_empty(), st[s])
				_hero(f, st[s])
				var text := JSON.stringify(SaveS.run_of(M))
				_hero(f, [])
				SaveS.restore_run(M, JSON.parse_string(text))
				var at: Array = M.open_at()
				await M.go_to(at[0], at[1])
				if at[0] != place:
					M.go_warp(place)
				await _case("%s, REOPENED, %s" % [nm, s], false, st[s])
			# an endless level laid on it
			_hero(20, [])
			M.endless = 1
			M.endless_floor = f
			M.go_endless()
			await _case("%s, ENDLESS" % nm, true)
			M.in_endless = false
			M.endless = 0
	M.get_tree().process_frame.disconnect(_close)
	OS.unset_environment("WS_LAYING")
	print("WAYSOPEN: %d cases, %d wrong" % [cases, wrong])


## (the gear screen opens by itself at a first word or a level, and holds the game: shut again)
func _close() -> void:
	if M._inv != null and M._inv.visible:
		M._inv.toggle()
	if M._mini != null and M._mini.open != "":
		M._mini.show_panel("")


func _dbg() -> void:
	while true:
		await M.get_tree().create_timer(10.0, true, false, true).timeout
		print("WAYSDBG %s: place %s going %s paused %s panel '%s' inv %s alive %s title %s state %s" % [where, M.place, M._going, M.get_tree().paused, M._mini.open, M._inv.visible, M.hero.alive, M.get("_title") != null, M.ways.state if M.ways != null else "-"])
