## A FLOOR LEFT HALFWAY, PICKED UP AGAIN (one_floor.gd ONE_FLOOR; with it off nothing here is asked). The game closed in the middle of
## a floor is never a death and nothing of the run is lost: opened again, he stands where he stood, on the floor as he left it.
##   KEPT, in the save's run as `keep`, written with it (main.gd save_now: every 5 s, and as the app is put away): the floor, its
## laying and its packs' deal (the run's `visit`), where he stands, his life, his Barrier and his flasks; who of the floor's foes is
## dead, where each living one stands, its life, and whether it was awake; what is open (chests, doors, levers' gates, seals), broken
## (barrels, urns, mirrors); what lies on the floor; what of the map he has seen; the floor's own quests and events; the run as he
## came in (what a fall goes back to); an endless level's burned words.
##   LAID AGAIN THE SAME: everything random as a floor is laid goes by the visit's number (`dice`, main.gd _build).
##   NOT KEPT, on purpose: a boss's fight, a stronghold's waves, the Bells cut off half way begin again, whole (the boss at full life,
## the hero before his door); blows in flight, burns and other passing states; bodies lying; foes called up or raised in a fight.
extends RefCounted

const OneFloor := preload("res://scripts/one_floor.gd")
const Stoker := preload("res://scripts/stoker.gd")
const KB := preload("res://scripts/keybearers.gd")

## (what is put back makes no sound)
class Mute extends RefCounted:
	func play(_name: String, _db := 0.0) -> void:
		pass


## (the foes the floor was laid with, as its laying put them: [[key, the foe], ...])
static var laid: Array = []


## Everything random of this visit's laying, by its number.
static func dice(place: String, n: int) -> void:
	seed(hash("one floor %d %s" % [n, place]))


static func _key(m) -> String:
	var p: Vector2 = m.get_meta("keep_post")
	# (by whom the floor's file has there: who_lives.gd)
	return "%s|%.1f|%.1f" % [m.stood if m.stood != "" else m.kind, p.x, p.y]


## The floor laid (main.gd _build, its end): who is on it.
static func floor_laid(main) -> void:
	laid = []
	if main._monsters == null:
		return
	for m in main._monsters.list:
		if is_instance_valid(m):
			m.set_meta("keep_post", m.get_meta("stood_at", m.world))
			laid.append([_key(m), m])


# --- written ---

static func of(main) -> Dictionary:
	if not OneFloor.here(main) or main.map == null or main.hero == null or (main.trial > 0 and main.daily == null) or laid.is_empty():
		return {}
	var h = main.hero
	var map = main.map
	var k := {"place": main.place, "x": h.world.x, "y": h.world.y, "fx": h.face.x, "fy": h.face.y,
		"life": h.life, "barrier": h.barrier, "potions": main.loot.potions, "entry": main.entry}
	if main.in_endless:
		k["endless"] = true
		k["burned"] = main.dungeon_words.duplicate()
		k["rolls"] = main.door_rolls.duplicate()
	# (THE PORTAL RUN: the level this floor is: portal_run.gd)
	if main.PortalRun.counts(main):
		k["level"] = main.PortalRun.level(main)
	var foes: Array = []
	var boss_up := false
	for q in laid:
		var m = q[1]
		if not is_instance_valid(m) or m.dead or m.is_queued_for_deletion():
			foes.append([q[0], 0])
			continue
		if m.boss:
			boss_up = true
			foes.append([q[0], 1])
			continue
		foes.append([q[0], 1, snappedf(m.world.x, 0.01), snappedf(m.world.y, 0.01), snappedf(float(m.life) / maxf(1.0, float(m.max_life)), 0.001), 0 if m.state == "sleep" else 1])
	k["foes"] = foes
	# (HORDES: the crowds he has put down)
	# (THE WARP BOUNTY: where its chest stands)
	if main.Warps.bounty_at(main) != Vector2.INF:
		k["bounty"] = [main.Warps.bounty_at(main).x, main.Warps.bounty_at(main).y]
	if main._monsters.horde != null:
		k["hordes"] = main._monsters.horde.done()
	if not boss_up and main._monsters.boss_fell:
		k["fell"] = [main._monsters.boss_at.x, main._monsters.boss_at.y]
	# (his boss's fight begun and not won: he is set back before it)
	if boss_up and not main.retry.is_empty():
		k["x"] = main.retry["spot"].x
		k["y"] = main.retry["spot"].y
	if main.home_way != null and is_instance_valid(main.home_way) and main.home_way.at != Vector2.INF:
		k["home"] = [main.home_way.at.x, main.home_way.at.y]
	if main._stairs != null and is_instance_valid(main._stairs) and main._stairs.opened >= 0:
		k["stair"] = main._stairs.opened
	var props: Array = []
	for i in map.props.size():
		if int(map.props[i].get("state", 0)) == 1:
			props.append(i)
	k["props"] = props
	var doors: Array = []
	for i in map.doors.size():
		var d: Dictionary = map.doors[i]
		if d["kind"] in ["door", "worddoor", "gate"] and int(d["want"]) == 1:
			doors.append(i)
		elif d.get("told", false):
			doors.append(-1 - i)
	k["doors"] = doors
	if main.sight != null and not main.sight.all:
		k["seen"] = Marshalls.raw_to_base64(main.sight.explored.compress(FileAccess.COMPRESSION_DEFLATE))
	# (the boss, once met: his skull stands on the map: plain_map.gd)
	if main._mini != null and main._mini.plain != null and not main._mini.plain.kept().is_empty():
		k["skull"] = main._mini.plain.kept()
	var drops: Array = []
	for d in main.loot._drops:
		var e := {"k": d["kind"], "x": d["at"].x, "y": d["at"].y}
		for f in ["pic", "amount", "word", "royal", "item", "choice"]:
			if d.has(f):
				e[f] = d[f]
		drops.append(e)
	k["drops"] = drops
	_quests_of(main, k)
	return k


static func _things_of(q) -> Array:
	return q._things.filter(func(t): return is_instance_valid(t["node"])).map(func(t): return [str(t["what"]), t["at"].x, t["at"].y, int(t.get("n", 0))])


static func _quests_of(main, k: Dictionary) -> void:
	var q6 = main.quest610
	if q6 != null:
		k["q6"] = _things_of(q6)
		var hs: Array = []
		for H in [q6.holds, q6.rooms]:
			hs.append([] if H == null or not is_instance_valid(H) else H.st.map(func(s): return {"words": s["words"].duplicate(), "open": s["open"], "won": s["won"]}))
			# (in a hall whose waves are not done: before its door)
			if H != null and is_instance_valid(H) and H.inside >= 0:
				var at: Vector2 = H._out_at(H.hold(H.inside))
				k["x"] = at.x
				k["y"] = at.y
		k["holds"] = hs
		if q6.pillars != null and is_instance_valid(q6.pillars):
			k["pillars"] = q6.pillars.pillars.map(func(p): return [p["lit"], p["by"], int(p["hits"])])
	if main.quest1115 != null:
		k["q11"] = _things_of(main.quest1115)
		k["pagesUsed"] = main.quest1115.pages_used
	if main.quest1620 != null:
		k["q16"] = _things_of(main.quest1620)
	if main.bells != null and main.bells.phase in ["won", "lost"]:
		k["bells"] = main.bells.phase
	elif main.bells != null and main.bells.phase == "asleep" and main.bells.known:
		k["bellKnown"] = true
	if main.shards != null:
		k["shards"] = main.shards._things.filter(func(t): return is_instance_valid(t["node"])).map(func(t): return [int(t["k"]), t["at"].x, t["at"].y])
	if main.temple != null and is_instance_valid(main.temple):
		k["temple"] = [main.temple.keys, main.temple.open or main.temple.began >= 0.0]
	var lying: Array = []
	for P in [main._monsters.perils, main._monsters.stands]:
		if P != null:
			for g in P.get_children():
				if g.is_queued_for_deletion():
					continue
				if g is Stoker.Gear:
					lying.append(["gear", g.at.x, g.at.y])
				elif g is KB.TempleKey:
					lying.append([str(g.what), g.at.x, g.at.y])
	k["lying"] = lying
	if main.cell_row != null and is_instance_valid(main.cell_row):
		var C = main.cell_row
		var open: Array = []
		for i in C.doors.size():
			if C.doors[i]["state"] in ["bang", "open"]:
				open.append(i)
		k["row"] = [open, C.key_held]
	if main.breach != null and is_instance_valid(main.breach):
		k["breach"] = main.breach.fell
	if main.gallery != null and main.gallery.on():
		k["mirrors"] = main.gallery.mirrors.map(func(m): return [int(m["frame"]), m["taken"]])


# --- brought back ---

## Where a saved run opens: on the floor it was left on, or, {} , in town as before. (main.gd _ready, before the floor is laid)
static func begin(main, run: Dictionary) -> Dictionary:
	if not OneFloor.on() or not (run.get("keep") is Dictionary):
		return {}
	var k: Dictionary = run["keep"]
	var place := str(k.get("place", ""))
	if not place.begins_with("floor") or not main.has_floor(int(place.trim_prefix("floor"))) or not (k.get("foes") is Array):
		return {}
	# (THE PORTAL RUN: a level left halfway opens as that level, or, its switch off, only where the floor is as strong as its number)
	if k.has("level") or main.PortalRun.counts(main):
		var f := int(place.trim_prefix("floor"))
		if main.PortalRun.counts(main):
			if main.PortalRun.floor_of(main) != f or int(k.get("level", f)) != main.PortalRun.level(main):
				return {}
			# (from before the portal, and the one who is this level's boss now had fallen there as one on the way: begun anew, from his town)
			if not k.has("level") and main.PortalRun.SIDE.has(str(main.PortalRun.here(main)["boss"])) and not (k["foes"] as Array).any(func(q): return str(q[0]).begins_with(str(main.PortalRun.here(main)["boss"]) + "|") and int(q[1]) == 1):
				return {}
		elif int(k.get("level", f)) != f:
			return {}
	if k.get("endless", false):
		if int(main.endless) <= 0 or place != "floor%d" % int(main.endless_floor):
			return {}
		main.in_endless = true
		main.dungeon_words = (k.get("burned", []) as Array).duplicate()
		main.door_rolls = {}
		for w in k.get("rolls", {}):
			main.door_rolls[w] = int(k["rolls"][w])
	return k


## The floor laid as it was, put as he left it (main.gd _ready, right after _build).
static func put_back(main, k: Dictionary) -> void:
	var map = main.map
	var h = main.hero
	var M = main._monsters
	var L = main.loot
	if k.get("entry") is Dictionary and not (k["entry"] as Dictionary).is_empty():
		main.entry = k["entry"]
	if M.horde != null:
		M.horde.put_down(k.get("hordes", []))
	# --- the foes: each found by its kind and its post
	var by := {}
	for q in laid:
		if not by.has(q[0]):
			by[q[0]] = []
		by[q[0]].append(q[1])
	var lost := 0
	var woken: Array = []
	for f in k["foes"]:
		var here: Array = by.get(str(f[0]), [])
		if here.is_empty():
			lost += 1
			continue
		var m = here.pop_front()
		if int(f[1]) == 0:
			M.list.erase(m)
			m.hide()
			m.queue_free()
		elif f.size() > 2:
			m.world = Vector2(float(f[2]), float(f[3]))
			m.life = maxf(1.0, float(m.max_life) * float(f[4]))
			if int(f[5]) == 1:
				woken.append(m)
	if lost > 0:
		push_warning("A FLOOR PICKED UP: %d of its foes not found again on %s" % [lost, main.place])
	main.set_meta("keep_lost", lost)
	main.Warps.bounty_back(k.get("bounty"))
	# --- what is open and what is broken
	for i in k.get("props", []):
		if int(i) >= map.props.size():
			continue
		var p: Dictionary = map.props[int(i)]
		p["state"] = 1
		if p["kind"] in ["barrel", "urn"]:
			p["solid"] = false
			map.walk[int(p["ty"]) * map.w + int(p["tx"])] = 1
			if main.look != null:
				main.look.prop_broken(int(p["i"]))
		elif main.look != null and str(p.get("name", "")) != "crank":
			main.look.prop_opened(int(p["i"]))
	for i0 in k.get("doors", []):
		var i := int(i0)
		if i < 0:
			map.doors[-1 - i]["told"] = true
			continue
		var d: Dictionary = map.doors[i]
		d["want"] = 1
		d["open"] = 1.0
		d["told"] = true
		for t in d["tiles" if d["kind"] == "gate" else "way"]:
			map.shut[int(t)] = 0
			map.walk[int(t)] = 1
		if main._doors != null:
			main._doors._show(i)
	# --- what he has seen
	if main.sight != null and str(k.get("seen", "")) != "":
		var was: PackedByteArray = Marshalls.base64_to_raw(str(k["seen"])).decompress(map.w * map.h, FileAccess.COMPRESSION_DEFLATE)
		if was.size() == map.w * map.h:
			var tiles := PackedInt32Array()
			for i in was.size():
				if was[i] == 1 and main.sight.explored[i] == 0:
					main.sight.explored[i] = 1
					tiles.append(i)
			if main.look != null:
				main.look.reveal(tiles)
	if main._mini != null and main._mini.plain != null:
		main._mini.plain.put_back(k.get("skull"))
	# --- what lies there
	for e in k.get("drops", []):
		var at := Vector2(float(e["x"]), float(e["y"]))
		match str(e["k"]):
			"word":
				L._word(at, str(e["word"]), true)
			"stone":
				L.meldstone_rises(at, 0.0, null, true)
				for d in L._drops:
					if d["kind"] == "stone":
						d["age"] = L.STONE_STANDS
						d["slammed"] = true
			_:
				var extra := {}
				for f in ["amount", "royal", "item", "choice"]:
					if e.has(f):
						extra[f] = e[f]
				# (gear lying by him not snatched up as the game opens: as a piece he dropped)
				if e["k"] == "gear":
					extra["dropped"] = true
				L._drop(str(e["k"]), at, str(e.get("pic", "orb")), extra)
	_quests_back(main, k)
	# --- he himself
	var to := Vector2(float(k["x"]), float(k["y"]))
	if not map.fits(to.x, to.y, h.RADIUS):
		to = main._free_near(to)
	# (a save from ground that is no part of the floor any more, floor 3's hall behind the fire that is gone: where one comes in)
	if not map.fits(to.x, to.y, h.RADIUS):
		to = main._free_near(map.start)
	h.world = to
	h.home = to
	h.face = Vector2(float(k["fx"]), float(k["fy"]))
	h.life = clampf(float(k["life"]), 1.0, h.max_life)
	h.barrier = clampf(float(k.get("barrier", 0.0)), 0.0, h.max_barrier)
	L.potions = clampi(int(k.get("potions", L.POTIONS)), 0, L.POTIONS)
	# (a breath to find his feet, the fight he was in coming on)
	h._invuln = maxf(h._invuln, 1.5)
	for m in woken:
		if is_instance_valid(m) and m.state == "sleep" and not m.get("held_in"):
			M.wake(m)
	h._place()
	# --- its boss dead: the way home already there
	if k.has("fell"):
		M.boss_fell = true
		M.boss_at = Vector2(float(k["fell"][0]), float(k["fell"][1]))
		_way_back(main, k)
	if main._hud != null:
		main._hud.floor_card = {}
	L.toast = {}
	L.msgs = []


static func _quests_back(main, k: Dictionary) -> void:
	var q6 = main.quest610
	if q6 != null:
		_clear(q6)
		for t in k.get("q6", []):
			q6._thing(str(t[0]), Vector2(float(t[1]), float(t[2])), int(t[3]))
		var hs: Array = k.get("holds", [])
		for j in mini(2, hs.size()):
			var H = q6.holds if j == 0 else q6.rooms
			if H == null or not is_instance_valid(H):
				continue
			for n in mini(H.st.size(), hs[j].size()):
				var s: Dictionary = hs[j][n]
				if not s["open"]:
					# (words laid and not burned: back with him, as they are when he leaves the floor: holds.gd give_back)
					for w in s["words"]:
						main.loot.words[w] = int(main.loot.words.get(w, 0)) + 1
					continue
				var sfx = H.sfx
				H.sfx = Mute.new()
				H.st[n]["words"] = (s["words"] as Array).duplicate()
				var said: int = main.loot.msgs.size()
				H.put_back = true
				H.open_door(n)
				H.put_back = false
				main.loot.msgs.resize(said)
				H.sfx = sfx
				H.st[n]["entered"] = s["won"]
				H.st[n]["won"] = s["won"]
		if k.has("pillars") and q6.pillars != null:
			var P: Array = q6.pillars.pillars
			for i in mini(P.size(), k["pillars"].size()):
				P[i]["lit"] = k["pillars"][i][0]
				P[i]["by"] = str(k["pillars"][i][1])
				P[i]["hits"] = int(k["pillars"][i][2])
	if main.quest1115 != null:
		_clear(main.quest1115)
		for t in k.get("q11", []):
			if str(t[0]) == "page":
				main.quest1115._drop_page(int(t[3]), Vector2(float(t[1]), float(t[2])))
			else:
				main.quest1115._thing(str(t[0]), Vector2(float(t[1]), float(t[2])), int(t[3]))
		main.quest1115.pages_used = int(k.get("pagesUsed", 0))
	if main.quest1620 != null:
		_clear(main.quest1620)
		for t in k.get("q16", []):
			main.quest1620._thing(str(t[0]), Vector2(float(t[1]), float(t[2])))
	if k.has("bells") and main.bells != null and main.bells.phase != "":
		main.bells.phase = str(k["bells"])
		main.bells.since = 1000.0
		for i in main.bells.states.size():
			main.bells.states[i] = 2 if k["bells"] == "won" else main.bells.states[i]
			main.bells.rung[i] = k["bells"] == "won"
		main.bells._show_bells()
	elif k.has("bellKnown") and main.bells != null:
		main.bells.known = true
	for t in k.get("shards", []):
		main.shards.lay(int(t[0]), Vector2(float(t[1]), float(t[2])))
	if k.has("temple") and main.temple != null and is_instance_valid(main.temple):
		main.temple.keys = int(k["temple"][0])
		if k["temple"][1]:
			main.temple.open_now()
	for t in k.get("lying", []):
		var at := Vector2(float(t[1]), float(t[2]))
		if str(t[0]) == "gear":
			var g = Stoker.Gear.new()
			g.mgr = main._monsters
			g.at = at
			g.t = 100.0
			main._monsters.perils.add_child(g)
		else:
			var key = KB.TempleKey.new()
			key.mgr = main._monsters
			key.at = at
			key.from = at
			key.what = str(t[0])
			if key.what == "vaultkey":
				key.label_text = preload("res://scripts/turnkey.gd").KEY_NAME
			key.t = 100.0
			main._monsters.stands.add_child(key)
			if key.what == "vaultkey" and main.cell_row != null:
				main.cell_row.key_node = key
	if k.has("row") and main.cell_row != null and is_instance_valid(main.cell_row):
		var C = main.cell_row
		for i in k["row"][0]:
			var dd: Dictionary = C.doors[int(i)]
			dd["state"] = "open"
			dd["t"] = 100.0
			C._carve(dd["k"], true)
			C._leaf_to(dd, C.data["leaf"][dd["ax"]]["open"])
			for m in dd["inside"]:
				if is_instance_valid(m) and not m.is_queued_for_deletion():
					m.held_in = false
					m.set_meta("row_hidden", false)
			dd["inside"] = []
		C.key_held = k["row"][1] == true
	if k.get("breach", false) == true and main.breach != null and is_instance_valid(main.breach):
		var B = main.breach
		B.fell = true
		B.heap_still = true
		B.gone_dark = true
		B.fire_to = -50.0
		# (its strongbox stands open if he had it open: `props`; closed in the second before it opens, it opens now)
		B._soon(0.6, B._open_box)
	if k.has("mirrors") and main.gallery != null:
		for i in mini(main.gallery.mirrors.size(), k["mirrors"].size()):
			var m: Dictionary = main.gallery.mirrors[i]
			m["frame"] = int(k["mirrors"][i][0])
			m["taken"] = k["mirrors"][i][1]
			main.gallery._show(m)


## What a floor's quest laid as it was come into, taken away: what he left lying is laid in its place.
static func _clear(q) -> void:
	for t in q._things:
		if is_instance_valid(t["node"]):
			t["node"].queue_free()
	q._things = []


## The boss dead before the game was closed: the way out open, or the waypoint risen, as it stood, nothing of it played again.
static func _way_back(main, k: Dictionary) -> void:
	var W = main.home_way
	# (THE QUESTS, ONE FLOOR EACH: its boss down, a beast of the hunt still up: the way home still to come)
	if W == null or (main.quest610 != null and main.quest610.hunt_holds()):
		return
	if OneFloor.ONE_FLOOR == 1:
		var st = main._stairs
		if st != null and is_instance_valid(st) and not main.map.stairs.is_empty():
			st._open({"world": main._monsters.boss_at}, int(k.get("stair", -1)))
			st.t = st.STAIR_OPENING
			st._f = 9999
			st._play()
		elif main.ways != null and is_instance_valid(main.ways):
			var y = main.ways
			var sfx = y.sfx
			y.sfx = Mute.new()
			y._boss_dead = true
			y._open()
			y._t = y._secs
			y._process(0.0)
			y.sfx = sfx
	W.already(Vector2(float(k["home"][0]), float(k["home"][1])) if k.has("home") else Vector2.INF)
