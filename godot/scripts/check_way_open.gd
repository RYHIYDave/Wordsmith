## THE WAYPOINT HOME IS NEVER HELD, AND A FOUND PIECE COMES WITH HIM: THE PROOF (quest_guard.gd WAYHOME_OPEN, his words of 13 Dec
## 2026: “No you should always be able to go to town”, “Waypoint held to quest or whatever shouldn't ever come up”; PIECES_COME, his
## words of 10 Dec 2026: “Make sure they don’t miss the quest item. … Don’t let them leave the level without getting the quest
## piece”). `--only=wayopen --shots=<dir> --phone=1266x585 [--wayhomeopen=0|1] [--piecescome=0|1] [--wayopen=f03_crank_gear,...]`.
## For every quest piece the guard knows (quest_guard.gd pieces()), on its own floor (the deepest he has reached, come into by its
## stairs), laid as the game lays it (its foe felled, its stronghold or Bells won, or lying from the floor's start):
##   (c) NOT FOUND (lying from the start and not seen; on floor 9, carried by a living foe): the waypoint home takes him home,
##       nothing said, and it stays where it is; back down by the town's waypoint, it is there again; the way on holds till his.
##   (a) FOUND and lying: the waypoint home pressed: he goes home, nothing said, and it is HIS as he arrives (its quest's own count)
##       and in the save (save.gd run_of). PIECES_COME off: home, not his.
##   (b) back down by the town's waypoint: it does not lie again (and its foe felled again: what drops is noted). PIECES_COME off:
##       there again (laid again or dropped again), and taken.
##   (d) taken before a trip home and back: still his after.
##   WAYHOME_OPEN off: the waypoint home refuses while it lies or is carried (the game of 13 Dec).
##   THE TEMPLE KEYS ARE PER VISIT (temple.gd `keys`, on floor 5's temple, not saved): a key, taken or come with him, is gone with
##   the floor when he leaves it by any way, and the floor laid again has its bearers back to drop them again (floor 5 is never
##   stuck). That is the game as it is, not this change: for the keys (a) is home, nothing said; (b) and (d) read "per visit: gone
##   with the floor, its bearers back", OK when that is what happens.
## And floors 10 and 15: the boss felled with a piece lying: it comes to him at once (way depth 11 on 10); one that comes into the
## world after the boss's death comes at once. PIECES_COME off: it stays lying.
## One line a piece, WAYOPEN <tag> ...: OK or WRONG; the table; the last line WAYOPEN DONE (open on|off, come on|off): n, m WRONG.
extends RefCounted

const QG := preload("res://scripts/quest_guard.gd")
const Stoker := preload("res://scripts/stoker.gd")
const Loot := preload("res://scripts/loot.gd")
const Save := preload("res://scripts/save.gd")

var M
var h
var G
var dir := ""
var n := 0
var wrong := 0
var table: Array = []
var OPEN := true
var COME := true


func _run(secs: float, until := Callable()) -> bool:
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		if is_instance_valid(h):
			h.life = h.max_life
		M.loot.offer = ""
		if until.is_valid() and until.call():
			return true
	return not until.is_valid()


func _settle() -> void:
	var t := 0.0
	while M._going and t < 10.0:
		await _run(0.1)
		t += 0.1


func _quiet(keep: Array, strip: bool) -> void:
	for o in M._monsters.list.duplicate():
		if strip and is_instance_valid(o) and not keep.has(str(o.kind)):
			M._monsters.list.erase(o)
			o.queue_free()
	for o in M._monsters.list:
		if is_instance_valid(o):
			o.state = "sleep"
	if M._hud != null:
		M._hud.floor_card = {}
	await _run(0.3)


func _foes(kinds: Array) -> Array:
	return M._monsters.list.filter(func(o): return is_instance_valid(o) and kinds.has(str(o.kind)) and not o.dead)


## Each living foe of `kinds` felled where he stands (moved 7 tiles off the waypoint), as a blow would.
func _fell(kinds: Array) -> int:
	var k := 0
	for o in _foes(kinds):
		k += 1
		o.world = M._spot_near(M._way.at, 7.0, o.world)
		o.hurt(1e9)
		await _run(0.2)
		if is_instance_valid(o) and not o.dead:
			o.damage(o.life + o.shield + 1.0, "phys", false, false, [], false, false, -1)
		await _run(0.2)
		if is_instance_valid(o) and not o.dead:
			o._die()
	await _run(Stoker.DIES_LONG + 0.6)
	return k


func _of(id: String) -> Array:
	return G.pieces().filter(func(p): return str(p["id"]).begins_with(id))


func _lying(id: String) -> Array:
	return _of(id).filter(func(p): return str(p["carrier"]) == "")


## The waypoint home pressed (he set on it): [home, what was said]. Not home: what stood in the way, printed (WAYOPEN NOT HOME).
func _home() -> Array:
	var r0: int = G.refused
	var was: String = M.place
	M._way.awake = true
	h.world = M._way.at
	h._place()
	await _run(0.2)
	var st := "here %s (awake %s, alive %s, %.2f tiles), going %s, warping %s, in town %s, paused %s" % [M._way.here(), M._way.awake, h.alive,
		h.world.distance_to(M._way.at), M._going, M._way._warping, M._way.in_town, M.get_tree().paused]
	await M._way.warp()
	await _run(1.5, func(): return M.is_home(M.place))
	await _settle()
	await _run(0.4)
	if not M.is_home(M.place):
		print("WAYOPEN NOT HOME from %s: before the press: %s; now on %s, going %s, warping %s" % [was, st, M.place, M._going, M._way._warping if M._way != null else null])
	return [M.is_home(M.place), G.last_line if G.refused > r0 else ""]


## Every piece lying on the floor taken (so that, the switch off, the waypoint home is his to take).
func _take_all() -> void:
	for i in 6:
		var ps: Array = G.pieces().filter(func(p): return str(p["carrier"]) == "")
		if ps.is_empty():
			return
		var pid: String = str(ps[0]["id"])
		await _take(pid.split(":")[0] + ":" + pid.split(":")[1] if pid.count(":") >= 1 else pid)


## From home, the town's waypoint pressed: back to his deepest floor (`fl`).
func _back(fl: int) -> bool:
	await _run(0.3)
	h.world = M._way.at
	h._place()
	await _run(0.3)
	await M._way.warp()
	await _run(2.0, func(): return M.place == "floor%d" % fl)
	await _settle()
	await _run(0.8)
	await _quiet([], false)
	return M.place == "floor%d" % fl


## Walked onto (the jars and the bird walked up to) till none of `id` lies.
func _take(id: String) -> bool:
	var before := _lying(id).size()
	if before == 0:
		return false
	var p: Dictionary = _lying(id)[0]
	h.world = M._spot_near(p["at"], 0.6, p["at"]) if id.ends_with("jar") or id == "q16:bird" else p["at"]
	h._place()
	await _run(3.0, func(): return _lying(id).size() < before)
	await _run(0.4)
	return _lying(id).size() < before


## Seen: he stands within sight of it a moment (its banner raised, or its own sign).
func _see(id: String) -> bool:
	var ps := _lying(id)
	if ps.is_empty():
		return false
	h.world = M._spot_near(ps[0]["at"], 4.5, h.world)
	h._place()
	await _run(1.0, func(): return G._seen.has(ps[0]["id"]))
	return G._seen.has(ps[0]["id"])


func _row(tag: String, fl: int, ok: Dictionary, notes: Array, born: String, before: String) -> void:
	n += 1
	var all := true
	for k in ok:
		all = all and ok[k]
	if not all:
		wrong += 1
	var cell := func(k): return ("OK" if ok[k] else "WRONG") if ok.has(k) else "-"
	table.append("%d|%s|%s|%s|%s|%s|%s|%s" % [fl, tag, born, before, cell.call("a"), cell.call("b"), cell.call("c"), cell.call("d")])
	print("WAYOPEN %s floor %d: %s: %s" % [tag, fl, "OK" if all else "WRONG", " | ".join(notes)])


## One piece: `c` {tag, fl, keep, id, lay, again (kinds whose fall lays it again), relay (lays it again otherwise), his, saved (of a
## save: his there), start (lies from the floor's start), born, before}.
func _piece(c: Dictionary) -> void:
	var tag: String = c["tag"]
	var fl: int = c["fl"]
	var id: String = c["id"]
	var notes: Array = []
	var ok := {}
	if c.has("pre"):
		c["pre"].call()
	M.way_depth = fl
	await M.go_to("floor%d" % fl, "down")
	await _settle()
	await _run(1.0)
	await _quiet(c["keep"], true)
	await c["lay"].call()
	await _run(0.6)
	if _lying(id).is_empty():
		_row(tag, fl, {"a": false}, ["NOT LAID: nothing to prove"], c["born"], c["before"])
		return
	# (c) NOT FOUND: lying from the start, not yet seen
	if c["start"]:
		var seen0: bool = G._seen.has(_lying(id)[0]["id"])
		if seen0:
			notes.append("(c) seen from where he came in already: not tried")
		else:
			var a0: Array = await _home()
			if not OPEN:
				ok["c"] = not a0[0] and a0[1] != ""
				notes.append("(c) switch off: the waypoint home refused: '%s'" % a0[1])
			else:
				var his0: bool = c["his"].call()
				var back0: bool = await _back(fl)
				var there: bool = not _lying(id).is_empty()
				var held: bool = there and G.refuse()
				ok["c"] = a0[0] and a0[1] == "" and not his0 and back0 and there and held
				notes.append("(c) not found: home %s, said '%s', his %s; back down %s: there again %s; the way on held %s" % [a0[0], a0[1], his0, back0, there, held])
		var s1: bool = await _see(id)
		notes.append("seen now %s" % s1)
	# (a) FOUND and lying
	var found: bool = not _lying(id).is_empty() and G.found(_lying(id)[0])
	var a: Array = await _home()
	if not OPEN:
		ok["a"] = not a[0] and a[1] != ""
		notes.append("(a) switch off: refused '%s'" % a[1])
		await _take(id)
		await _take_all()
		var a1: Array = await _home()
		await _back(fl)
		if c.get("per_visit", false):
			ok["d"] = a1[0] and not c["his"].call() and _lying(id).is_empty() and not _foes(c["again"]).is_empty()
			notes.append("(d) per visit: taken on the floor, home %s; back down: gone with the floor (his %s, lying %d), its bearers back %s" % [a1[0], c["his"].call(), _lying(id).size(), not _foes(c["again"]).is_empty()])
		else:
			ok["d"] = a1[0] and c["his"].call() and _lying(id).is_empty()
			notes.append("(d) taken on the floor, home %s, back down: his %s, lying %d" % [a1[0], c["his"].call(), _lying(id).size()])
		_row(tag, fl, ok, notes, c["born"], c["before"])
		return
	if c.get("per_visit", false):
		ok["a"] = found and a[0] and a[1] == ""
		notes.append("(a) found %s; home %s, said '%s'" % [found, a[0], a[1]])
		var bk: bool = await _back(fl)
		ok["b"] = bk and _lying(id).is_empty() and not c["his"].call() and not _foes(c["again"]).is_empty()
		notes.append("(b) per visit: back down %s: gone with the floor (his %s, lying %d), its bearers back %s" % [bk, c["his"].call(), _lying(id).size(), not _foes(c["again"]).is_empty()])
		await _fell(c["again"])
		await _take(id)
		await _take(id)
		var took_keys: bool = c["his"].call()
		var ak: Array = await _home()
		var bk2: bool = await _back(fl)
		ok["d"] = took_keys and ak[0] and bk2 and not c["his"].call() and _lying(id).is_empty() and not _foes(c["again"]).is_empty()
		notes.append("(d) per visit: taken (%s), home %s, back down %s: gone with the floor (his %s), its bearers back %s" % [took_keys, ak[0], bk2, c["his"].call(), not _foes(c["again"]).is_empty()])
		_row(tag, fl, ok, notes, c["born"], c["before"])
		return
	var his_a: bool = c["his"].call()
	var r: Dictionary = Save.run_of(M)
	var in_save: bool = c["saved"].call(r)
	if COME:
		ok["a"] = found and a[0] and a[1] == "" and his_a and in_save
	else:
		ok["a"] = found and a[0] and a[1] == "" and not his_a
	notes.append("(a) found %s; home %s, said '%s'; his as he arrives %s; in the save %s" % [found, a[0], a[1], his_a, in_save])
	# (b) back down
	var back: bool = await _back(fl)
	var lies := _lying(id).size()
	var dropped := -1
	if COME:
		if not _foes(c["again"]).is_empty():
			await _fell(c["again"])
			dropped = _lying(id).size()
		ok["b"] = back and lies == 0 and c["his"].call()
		notes.append("(b) back down %s: lying %d; its foe felled again: %s" % [back, lies, "none back" if dropped < 0 else "%d dropped" % dropped])
		# (NO SPARE: a piece already his drops no second one, and the way on does not wait for one)
		if c.has("no_spare"):
			var spare: Array = c["no_spare"].call()
			ok["b"] = ok["b"] and dropped <= 0 and not G.refuse() and spare[0]
			notes.append("(no spare: dropped %d, the way on held %s; %s)" % [dropped, G.refuse(), spare[1]])
		if dropped > 0:
			await _take(id)
			notes.append("(walked over: %d left, still his %s, the way on held %s)" % [_lying(id).size(), c["his"].call(), G.refuse()])
	else:
		var how := "lying again" if lies > 0 else ""
		if lies == 0 and not _foes(c["again"]).is_empty():
			await _fell(c["again"])
			how = "its foe felled again: dropped %s" % (not _lying(id).is_empty())
		elif lies == 0 and c["relay"].is_valid():
			how = await c["relay"].call()
		var took: bool = await _take(id)
		ok["b"] = back and not his_a and took and c["his"].call()
		notes.append("(b) switch PIECES_COME off: back down %s: %s; taken %s, his %s" % [back, how, took, c["his"].call()])
	# (d) his before a trip: still his after
	var a2: Array = await _home()
	var back2: bool = await _back(fl)
	ok["d"] = a2[0] and back2 and c["his"].call() and _lying(id).is_empty()
	notes.append("(d) home %s, back down %s: his %s, lying %d" % [a2[0], back2, c["his"].call(), _lying(id).size()])
	_row(tag, fl, ok, notes, c["born"], c["before"])
	for i in 3:
		if _lying(id).is_empty():
			break
		await _take(id)


func run(main, hero, out: String) -> void:
	M = main
	h = hero
	dir = out
	G = M.quest_guard
	OPEN = QG.WAYHOME_OPEN
	COME = QG.PIECES_COME
	var loot = M.loot
	h.unhurt = true
	loot.level = 40
	loot.ring_lit = true
	loot.quest = ""
	loot.taught = true
	loot.word_tried = true
	loot.chained_told = true
	loot.furnace = "asked"
	loot.meld_ask = true
	loot.meld = ""
	loot.derive()
	h.walked = 50.0
	loot.cleared = 19
	var q6 = M.quest610
	var q11 = M.quest1115
	var q16 = M.quest1620
	q6.feather = "given"
	q6.city_seen = true
	q6.pieces = 0
	q6.roll_pages = 0
	q11.jar = "asked"
	q11.pages = 0
	q11.clapper = ""
	q16.bird = "asked"
	q16.bird_parts = 0
	q16.captain_jar = ""
	print("WAYOPEN WAYHOME_OPEN %s, PIECES_COME %s, QUEST_PIECE_GUARD %s" % [OPEN, COME, QG.QUEST_PIECE_GUARD])
	var none := Callable()
	var nothing := func() -> void: pass
	var bit := func(r: Dictionary, k: String, b: int) -> bool: return (int(r.get(k, 0)) & b) != 0
	var cases: Array = [
		{"tag": "f03_crank_gear", "fl": 3, "keep": ["stoker"], "id": "gear", "again": ["stoker"], "relay": none, "start": false,
			"born": "dropped by the Stoker as he falls (not the floor's boss)", "before": "YES: the way on opens at the Chained's fall",
			"lay": func() -> void: await _fell(["stoker"]),
			"his": func() -> bool: return loot.furnace == "gear", "saved": func(r: Dictionary) -> bool: return str(r.get("furnace")) == "gear",
			"no_spare": func() -> Array: return [M.furnace != null and M.furnace.step == "gear", "the furnace's step '%s'" % (M.furnace.step if M.furnace != null else "none")]},
		{"tag": "f05_temple_key", "fl": 5, "keep": ["keyblade", "keyflame"], "id": "key:", "again": ["keyblade", "keyflame"], "relay": none, "start": false, "per_visit": true,
			"born": "dropped by each keybearer as he falls", "before": "no: the shaft opens at the Fleshmancer's fall, behind the door the keys open",
			"lay": func() -> void: await _fell(["keyblade", "keyflame"]),
			"his": func() -> bool: return M.temple != null and int(M.temple.keys) >= 1, "saved": func(_r: Dictionary) -> bool: return false},
		{"tag": "f05_meldstone", "fl": 5, "keep": ["fleshmancer"], "id": "stone", "again": ["fleshmancer"], "relay": none, "start": false,
			"born": "rises where the Fleshmancer (the floor's boss) falls", "before": "no: same fall",
			"lay": func() -> void:
				await _fell(["fleshmancer"])
				await _run(Loot.STONE_WAIT + 0.5),
			"his": func() -> bool: return loot.meld != "", "saved": func(r: Dictionary) -> bool: return str(r.get("meld")) != ""},
		{"tag": "f06_muster_roll_page", "fl": 6, "keep": [], "id": "q6:roll", "again": [], "start": false,
			"born": "falls as a stronghold is won (floors 6 to 10)", "before": "YES: strongholds are his choice",
			"relay": func() -> String:
				var hs = q6.holds
				if hs == null or not is_instance_valid(hs) or hs.st.is_empty() or bool(hs.st[0]["won"]):
					return "no stronghold standing"
				hs._won(0)
				await _run(0.6)
				return "its stronghold won again",
			"lay": func() -> void:
				q6.holds._won(0)
				await _run(0.6),
			"his": func() -> bool: return q6.roll_pages >= 1, "saved": func(r: Dictionary) -> bool: return int(r.get("rollPages", 0)) >= 1},
		{"tag": "f09_ward_stone_piece_lying", "fl": 9, "keep": ["mistwolf"], "id": "q6:piece", "again": ["mistwolf"], "relay": none, "start": false,
			"born": "carried by the Mist Wolf, the Troll Chieftain, the Stag (the boss); dropped as each falls", "before": "no: carried pieces hold the way on",
			"pre": func() -> void: q6.pieces = 6,
			"lay": func() -> void:
				var w = _foes(["mistwolf"])
				if not w.is_empty():
					w[0].world = M._spot_near(M._way.at, 7.0, w[0].world)
					w[0].dead = true
					q6.killed(w[0])
				await _run(0.8),
			"his": func() -> bool: return (int(q6.pieces) & 1) != 0, "saved": func(r: Dictionary) -> bool: return bit.call(r, "pieces", 1)},
		{"tag": "f11_bell_clapper", "fl": 11, "keep": [], "id": "q11:clapper", "again": [], "start": false,
			"born": "falls as the Bells are first won (floors 11 to 15)", "before": "YES: the Bells are his choice",
			"relay": func() -> String:
				var b = M.bells
				if b == null or str(b.phase) == "" or str(b.phase) == "won":
					q11.bells_won(M._spot_near(M._way.at, 7.0, M._way.at))
					await _run(0.6)
					return "no Bells standing: laid as they would drop it"
				b._won(M._spot_near(M._way.at, 7.0, M._way.at))
				await _run(0.6)
				return "its Bells won again",
			"lay": func() -> void:
				var b = M.bells
				if b != null and str(b.phase) != "" and str(b.phase) != "won":
					b._won(M._spot_near(M._way.at, 7.0, M._way.at))
				else:
					q11.bells_won(M._spot_near(M._way.at, 7.0, M._way.at))
				await _run(0.6),
			"his": func() -> bool: return q11.clapper == "got", "saved": func(r: Dictionary) -> bool: return str(r.get("clapper")) == "got"},
		{"tag": "f12_criers_voice", "fl": 12, "keep": [], "id": "q11:jar", "again": [], "relay": none, "lay": nothing, "start": true,
			"pre": func() -> void: q11.jar = "asked",
			"born": "lies from the floor's start", "before": "no: lies from the start",
			"his": func() -> bool: return q11.jar == "got", "saved": func(r: Dictionary) -> bool: return str(r.get("jar")) == "got"},
		{"tag": "f12_captains_voice", "fl": 12, "keep": [], "id": "q16:jar", "again": [], "relay": none, "lay": nothing, "start": true,
			"pre": func() -> void: q16.captain_jar = "",
			"born": "lies from the floor's start", "before": "no: lies from the start",
			"his": func() -> bool: return q16.captain_jar == "got", "saved": func(r: Dictionary) -> bool: return str(r.get("captainJar")) == "got"},
		{"tag": "f13_unstruck_page", "fl": 13, "keep": ["palimpsest", "scraper", "quill"], "id": "q11:page", "again": ["palimpsest", "scraper", "quill"], "relay": none, "start": false,
			"born": "dropped as the last of the pair (the floor's boss) falls; only once the jar is given", "before": "no: same fall",
			"pre": func() -> void: q11.jar = "given",
			"lay": func() -> void: await _fell(["palimpsest", "scraper", "quill"]),
			"his": func() -> bool: return (int(q11.pages) & 1) != 0, "saved": func(r: Dictionary) -> bool: return bit.call(r, "pages", 1)},
		{"tag": "f14_unstruck_page", "fl": 14, "keep": ["physician"], "id": "q11:page", "again": ["physician"], "relay": none, "start": false,
			"born": "dropped as the Physician (the floor's boss) falls; once the jar is given", "before": "no: same fall",
			"lay": func() -> void: await _fell(["physician"]),
			"his": func() -> bool: return (int(q11.pages) & 2) != 0, "saved": func(r: Dictionary) -> bool: return bit.call(r, "pages", 2)},
		{"tag": "f15_unstruck_page", "fl": 15, "keep": [], "id": "q11:page", "again": [], "relay": none, "lay": nothing, "start": true,
			"born": "lies from the floor's start, chained in the stacks; once the jar is given", "before": "no: lies from the start",
			"his": func() -> bool: return (int(q11.pages) & 4) != 0, "saved": func(r: Dictionary) -> bool: return bit.call(r, "pages", 4)},
		{"tag": "f17_songbirds_key", "fl": 17, "keep": ["prince"], "id": "q16:key", "again": ["prince"], "relay": none, "start": false,
			"born": "dropped as the Prince (the floor's boss) falls", "before": "no: same fall",
			"lay": func() -> void: await _fell(["prince"]),
			"his": func() -> bool: return (int(q16.bird_parts) & int(q16.Q["bits"]["key"])) != 0, "saved": func(r: Dictionary) -> bool: return bit.call(r, "birdParts", int(q16.Q["bits"]["key"]))},
		{"tag": "f18_songbirds_spring", "fl": 18, "keep": ["gqueen"], "id": "q16:spring", "again": ["gqueen"], "relay": none, "start": false,
			"born": "dropped as the Queen (the floor's boss) falls", "before": "no: same fall",
			"lay": func() -> void: await _fell(["gqueen"]),
			"his": func() -> bool: return (int(q16.bird_parts) & int(q16.Q["bits"]["spring"])) != 0, "saved": func(r: Dictionary) -> bool: return bit.call(r, "birdParts", int(q16.Q["bits"]["spring"]))},
		{"tag": "f19_songbird", "fl": 19, "keep": ["gking"], "id": "q16:bird", "again": ["gking"], "relay": none, "start": false,
			"born": "before the throne from the start, his to take once the King (the floor's boss) falls", "before": "no: same fall",
			"lay": func() -> void: await _fell(["gking"]),
			"his": func() -> bool: return (int(q16.bird_parts) & int(q16.Q["bits"]["body"])) != 0, "saved": func(r: Dictionary) -> bool: return bit.call(r, "birdParts", int(q16.Q["bits"]["body"]))},
	]
	var only: Array = Array(M._arg("wayopen").split(",", false))
	for c in cases:
		if only.is_empty() or only.has(c["tag"]):
			await _piece(c)
	if only.is_empty() or only.has("f09_ward_stone_piece_carried"):
		await _carried()
	if only.is_empty() or only.has("last_boss"):
		await _last_boss(10)
		await _last_boss(15)
	print("WAYOPEN TABLE floor|piece|how it comes into the world|its floor's way on taken before it comes?|a|b|c|d")
	for r in table:
		print("WAYOPEN TABLE " + r)
	print("WAYOPEN DONE (open %s, come %s): %d, %d WRONG" % ["on" if OPEN else "off", "on" if COME else "off", n, wrong])


## Floor 9, the Troll Chieftain's piece carried by him alive (NOT FOUND): (c) the waypoint home, nothing said; it stays with him;
## back down, carried again, the way on held; he felled, it lies (found): (a) the waypoint home: his as he arrives (PIECES_COME);
## (d) his after a trip.
func _carried() -> void:
	var q6 = M.quest610
	var ok := {}
	var notes: Array = []
	q6.pieces = 5
	M.way_depth = 9
	await M.go_to("floor9", "down")
	await _settle()
	await _run(1.0)
	await _quiet(["warchief"], true)
	var by := _of("q6:carried:1")
	var born := "carried by the Troll Chieftain (a side boss), dropped as he falls"
	var before := "no: a carried piece holds the way on (floor 9 only)"
	if by.is_empty():
		_row("f09_ward_stone_piece_carried", 9, {"c": false}, ["not carried"], born, before)
		return
	var a: Array = await _home()
	if not OPEN:
		ok["c"] = not a[0] and a[1] != ""
		notes.append("(c) switch off: refused '%s'" % a[1])
		_row("f09_ward_stone_piece_carried", 9, ok, notes, born, before)
		return
	var back: bool = await _back(9)
	var again := _of("q6:carried:1")
	var held: bool = not again.is_empty() and G.refuse()
	ok["c"] = a[0] and a[1] == "" and (int(q6.pieces) & 2) == 0 and back and held
	notes.append("(c) carried: home %s, said '%s'; back down %s: carried again %s, the way on held %s" % [a[0], a[1], back, not again.is_empty(), held])
	await _fell(["warchief"])
	var lies := not _lying("q6:piece").is_empty()
	var a2: Array = await _home()
	var his: bool = (int(q6.pieces) & 2) != 0
	ok["a"] = lies and a2[0] and (his if COME else not his)
	notes.append("(a) he felled, it lies %s; home %s: his %s" % [lies, a2[0], his])
	var back2: bool = await _back(9)
	if not COME:
		await _fell(["warchief"])
		await _take("q6:piece")
	var a3: Array = await _home()
	var back3: bool = await _back(9)
	ok["d"] = back2 and a3[0] and back3 and (int(q6.pieces) & 2) != 0 and _of("q6:carried:1").is_empty()
	notes.append("(d) his %s; back down: the Chieftain carries it again %s" % [(int(q6.pieces) & 2) != 0, not _of("q6:carried:1").is_empty()])
	_row("f09_ward_stone_piece_carried", 9, ok, notes, born, before)


## Floors 10 and 15, the boss felled with a piece lying (10: a stronghold won, its page; 15: the stacks' page, unseen): it comes to
## him at once, and one come into the world after the boss's death (10: a page as a stronghold would drop it; 15: the clapper as the
## Bells would) comes at once too. PIECES_COME off: they stay lying.
func _last_boss(fl: int) -> void:
	var q6 = M.quest610
	var q11 = M.quest1115
	var ok := {}
	var notes: Array = []
	q6.roll_pages = 0
	q11.jar = "given"
	q11.pages = 0
	q11.clapper = ""
	M.way_depth = fl
	await M.go_to("floor%d" % fl, "down")
	await _settle()
	await _run(1.0)
	await _quiet([], false)
	var id := "q6:roll" if fl == 10 else "q11:page"
	if fl == 10 and q6.holds != null and is_instance_valid(q6.holds) and not q6.holds.st.is_empty():
		q6.holds._won(0)
	await _run(0.6)
	var before := _lying(id).size()
	var bosses: Array = M._monsters.list.filter(func(o): return is_instance_valid(o) and o.boss and not o.dead).map(func(o): return str(o.kind))
	await _fell(bosses)
	await _run(0.5)
	var his1: bool = q6.roll_pages >= 1 if fl == 10 else (int(q11.pages) & 4) != 0
	var left1 := _lying(id).size()
	if COME and OPEN:
		ok["a"] = before >= 1 and left1 == 0 and his1 and (fl != 10 or M.way_depth == 11)
	else:
		ok["a"] = before >= 1 and left1 >= 1 and not his1
	notes.append("%s lying %d; the boss (%s) felled: way depth %d, lying now %d, his %s" % [id, before, bosses, M.way_depth, left1, his1])
	var id2 := "q6:roll" if fl == 10 else "q11:clapper"
	if fl == 10:
		q6.roll_page_at(M._spot_near(M._way.at, 8.0, M._way.at))
	else:
		q11.bells_won(M._spot_near(M._way.at, 8.0, M._way.at))
	await _run(0.2)
	var born2: bool = not _lying(id2).is_empty() or (fl == 10 and q6.roll_pages >= 2) or (fl == 15 and q11.clapper == "got")
	await _run(0.8)
	var his2: bool = q6.roll_pages >= 2 if fl == 10 else q11.clapper == "got"
	if COME and OPEN:
		ok["b"] = born2 and _lying(id2).is_empty() and his2
	else:
		ok["b"] = not _lying(id2).is_empty() and not his2
	notes.append("after its death a %s comes into the world: lying %d, his %s" % [id2, _lying(id2).size(), his2])
	_row("f%d_after_the_boss" % fl, fl, ok, notes, "floor %d's boss dead" % fl, "-")
