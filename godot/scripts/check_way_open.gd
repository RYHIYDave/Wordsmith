## THE WAYPOINT HOME IS NEVER HELD: THE PROOF THAT NOTHING CAN BE MISSED (quest_guard.gd WAYHOME_OPEN, his word of 13 Dec 2026:
## “No you should always be able to go to town”; his rule of 10 Dec 2026, which the ways on alone now keep: “Make sure they don’t
## miss the quest item.”). `--only=wayopen --shots=<dir> --phone=1266x585 [--wayhomeopen=0|1] [--wayopen=f03_gear,...]`.
## For every quest piece the guard knows (quest_guard.gd pieces()), on its own floor, laid as the game lays it (its foe fallen, its
## stronghold or Bells won, or lying from the floor's start):
##   (a) the piece not his (lying; on floor 9 also carried by a living foe): the waypoint home pressed takes him home, nothing said;
##   (b) back down by the town's waypoint, the piece is there again: lying again (marked on the map), or carried again by the foe
##       whose fall drops it (that foe felled, it lies, marked); and he takes it;
##   (c) the way on refuses while it lies (asked of the guard as ways.gd and stairs.gd ask it), and does not once it is his;
##   (d) taken before a trip home and back, it is still his after it, and none of it lies again (and, its foe felled once more,
##       what drops again is noted: walked over, it goes).
## One line a piece, WAYOPEN <tag> a b c d: OK or WRONG and what was found; the last line WAYOPEN DONE (switch on|off): n pieces,
## m WRONG. With the switch off (today's game of 13 Dec) the waypoint home refuses (a is then that it does).
extends RefCounted

const QG := preload("res://scripts/quest_guard.gd")
const Stoker := preload("res://scripts/stoker.gd")
const Loot := preload("res://scripts/loot.gd")

var M
var h
var G
var dir := ""
var n := 0
var wrong := 0
var table: Array = []
var chain_rows: Array = []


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


## Every foe on the floor asleep (none but `keep` kinds where `strip`), the floor seen whole, its name card gone.
func _quiet(keep: Array, strip: bool) -> void:
	if M.sight != null:
		M.sight.see_all()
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


## Each living foe of `kinds` felled where he stands, as a blow would (its own death: what it drops, the quests' `killed`).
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


func _marked(at: Vector2) -> bool:
	for m in M._mini._marks():
		if m.size() > 6 and (str(m[6]) == "quest" or str(m[6]) == "bird") and int(m[0]) == floori(at.x) and int(m[1]) == floori(at.y):
			return true
	return false


## The waypoint home pressed (he set on it): [home, what was said].
func _home() -> Array:
	var r0: int = G.refused
	M._way.awake = true
	h.world = M._way.at
	h._place()
	await _run(0.2)
	await M._way.warp()
	await _run(1.2, func(): return M.is_home(M.place))
	await _settle()
	await _run(0.4)
	return [M.is_home(M.place), G.last_line if G.refused > r0 else ""]


## From home, the town's waypoint pressed, to floor `fl`: back on it, quiet.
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


## Taken: walked onto (the jars and the bird walked up to), till none of `id` lies.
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


func _snap(name: String) -> void:
	if dir != "":
		await M._snap("%s/%s.png" % [dir, name])


## One piece: `c` {tag, fl, keep (the kinds kept on the floor the first time), id, lay (lays it the first time), again (kinds whose
## fall lays it again, or []), relay (lays it again otherwise, or an invalid Callable), his (whether it is his)}.
func _piece(c: Dictionary) -> void:
	var tag: String = c["tag"]
	var fl: int = c["fl"]
	var id: String = c["id"]
	var notes: Array = []
	var ok := {"a": false, "b": false, "c": false, "d": false}
	if c.has("pre"):
		c["pre"].call()
	# (each piece on a floor freshly laid, come down into: nothing left over from the piece before; the deepest he has reached,
	# as a player come to it by its stairs)
	M.way_depth = fl
	M.way_back = 0
	if true:
		await M.go_to("floor%d" % fl, "down")
		await _settle()
		await _run(1.0)
	await _quiet(c["keep"], true)
	await c["lay"].call()
	await _run(0.6)
	var lies := _of(id)
	notes.append("laid: %s" % [lies.map(func(p): return "%s%s" % [p["id"], (" carried by " + str(p["carrier"])) if p["carrier"] != "" else " lying"])])
	if lies.is_empty():
		_row(tag, fl, ok, notes + ["NOT LAID: nothing to prove (foes: %s; drops: %s)" % [M._monsters.list.filter(func(o): return is_instance_valid(o)).map(func(o): return "%s%s" % [o.kind, " dead" if o.dead else ""]), M.loot._drops.map(func(d): return str(d["kind"]))]])
		return
	# (a) the waypoint home (first: the way on asked first would bring to him what he cannot walk to, NO TRAP)
	var a: Array = await _home()
	# (c) before: with the switch off, refused at the waypoint by the same line the way on says
	var c1: bool = (not QG.WAYHOME_OPEN and not a[0] and a[1] != "") or QG.WAYHOME_OPEN
	var line1: String = a[1] if not QG.WAYHOME_OPEN else "(asked back down)"
	if QG.WAYHOME_OPEN:
		ok["a"] = a[0] and a[1] == ""
		notes.append("(a) home %s, said '%s'" % [a[0], a[1]])
	else:
		ok["a"] = not a[0] and a[1] != ""
		notes.append("(a) switch off: refused %s, '%s'" % [not a[0], a[1]])
		await M.go_to("town", "start")
		await _settle()
		await _run(0.8)
	if not M.is_home(M.place):
		_row(tag, fl, ok, notes + ["not home: stopped"])
		return
	# (b) back down: there again
	var back: bool = await _back(fl)
	var how := ""
	var again := _lying(id)
	if not again.is_empty():
		how = "lying again"
	elif not _of(id).is_empty():
		how = "carried again by %s" % _of(id)[0]["carrier"]
	var foes_again: Array = _foes(c["again"]).map(func(o): return str(o.kind))
	if again.is_empty() and not foes_again.is_empty():
		var k: int = await _fell(c["again"])
		again = _lying(id)
		how = ("%s again, %d felled: it dropped" % [how if how != "" else "its foe(s) " + str(foes_again), k]) if not again.is_empty() else "its foe(s) %s back, felled: NOTHING dropped" % [foes_again]
	elif again.is_empty() and c["relay"].is_valid():
		var r: String = await c["relay"].call()
		again = _lying(id)
		how = "%s: %s" % [r, "it lies" if not again.is_empty() else "NOTHING laid"]
	if again.is_empty() and how == "":
		how = "NOT THERE (no foe of %s back, nothing lays it)" % [c["again"]]
	var marked := not again.is_empty() and _marked(again[0]["at"])
	# (c) refuses while it lies, back down too
	var c2: bool = not again.is_empty() and G.refuse()
	await _run(0.3)
	await _snap("%s_b_back_down" % tag)
	var gone_to_him: bool = again.size() > 0 and _lying(id).is_empty() and c["his"].call()
	var took: bool = gone_to_him or await _take(id)
	await _run(0.5)
	var his_now: bool = c["his"].call()
	# (c) after: once it is his, the way on refuses only for what else lies (another of it, or another quest's piece on the floor)
	var rest := _of(id).size()
	var others: Array = G.pieces().map(func(p): return str(p["id"]))
	var c3: bool = G.refuse() if not others.is_empty() else not G.refuse()
	ok["b"] = back and not again.is_empty() and marked and took and his_now
	ok["c"] = c1 and c2 and c3
	notes.append("(b) back down %s: %s; marked %s; taken %s%s, his %s" % [back, how, marked, took, " (it came to him as the way on refused: NO TRAP)" if gone_to_him else "", his_now])
	notes.append("(c) way on before '%s' %s, back down %s, after taken %s (still on the floor: %s)" % [line1, c1, c2, c3, others])
	# (d) taken before the trip: still his after it, none lying again, none dropping again
	if rest > 0:
		for i in 4:
			if _lying(id).is_empty():
				break
			await _take(id)
		rest = _of(id).size()
	var a2: Array = await _home()
	if not a2[0]:
		await M.go_to("town", "start")
		await _settle()
		await _run(0.8)
	var back2: bool = await _back(fl)
	var his2: bool = c["his"].call()
	var lies2 := _of(id).size()
	var dropped2 := -1
	if not _foes(c["again"]).is_empty():
		await _fell(c["again"])
		dropped2 = _of(id).size()
	# (one dropped again though his already: walked over, it goes, and the way on is his again: a second of it, not a loss)
	var cleared2 := ""
	if dropped2 > 0:
		for i in 3:
			if _lying(id).is_empty():
				break
			await _take(id)
		cleared2 = ", walked over: %d left, still his %s, the way on held %s" % [_of(id).size(), c["his"].call(), G.refuse()]
	ok["d"] = back2 and his2 and lies2 == 0
	notes.append("(d) back down again %s: his %s; lying %d; its foe felled again: %s%s" % [back2, his2, lies2, "none back" if dropped2 < 0 else "%d dropped" % dropped2, cleared2])
	_row(tag, fl, ok, notes)
	# (anything dropped again picked up, so the next floor's ways are its own)
	for i in 3:
		if _lying(id).is_empty():
			break
		await _take(id)


func _row(tag: String, fl: int, ok: Dictionary, notes: Array) -> void:
	n += 1
	var all: bool = ok["a"] and ok["b"] and ok["c"] and ok["d"]
	if not all:
		wrong += 1
	table.append("%d|%s|%s|%s|%s|%s" % [fl, tag, ok["a"], ok["b"], ok["c"], ok["d"]])
	print("WAYOPEN %s floor %d: a %s b %s c %s d %s: %s: %s" % [tag, fl, ok["a"], ok["b"], ok["c"], ok["d"], "OK" if all else "WRONG", " | ".join(notes)])


func run(main, hero, out: String) -> void:
	M = main
	h = hero
	dir = out
	G = M.quest_guard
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
	M.way_depth = 20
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
	var sw := "on" if QG.WAYHOME_OPEN else "off"
	print("WAYOPEN the switch WAYHOME_OPEN is %s; QUEST_PIECE_GUARD %s" % [sw, QG.QUEST_PIECE_GUARD])
	var none := Callable()
	var nothing := func() -> void: pass
	var cases: Array = [
		{"tag": "f03_crank_gear", "fl": 3, "keep": ["stoker"], "id": "gear", "again": ["stoker"], "relay": none,
			"lay": func() -> void: await _fell(["stoker"]),
			"his": func() -> bool: return loot.furnace == "gear"},
		{"tag": "f05_temple_key", "fl": 5, "keep": ["keyblade", "keyflame"], "id": "key:", "again": ["keyblade", "keyflame"], "relay": none,
			"lay": func() -> void: await _fell(["keyblade", "keyflame"]),
			"his": func() -> bool: return M.temple != null and int(M.temple.keys) >= 1},
		{"tag": "f05_meldstone", "fl": 5, "keep": ["fleshmancer"], "id": "stone", "again": ["fleshmancer"], "relay": none,
			"lay": func() -> void:
				await _fell(["fleshmancer"])
				await _run(Loot.STONE_WAIT + 2.0),
			"his": func() -> bool: return loot.meld != ""},
		{"tag": "f06_muster_roll_page", "fl": 6, "keep": [], "id": "q6:roll", "again": [],
			"relay": func() -> String:
				var hs = q6.holds
				if hs == null or not is_instance_valid(hs) or hs.st.is_empty():
					return "no stronghold on the floor"
				if bool(hs.st[0]["won"]):
					return "its stronghold already won"
				hs._won(0)
				await _run(0.6)
				return "its stronghold standing again, won again",
			"lay": func() -> void:
				q6.holds._won(0)
				await _run(0.6),
			"his": func() -> bool: return q6.roll_pages >= 1},
		{"tag": "f09_ward_stone_piece_lying", "fl": 9, "keep": ["mistwolf"], "id": "q6:piece", "again": ["mistwolf"], "relay": none,
			"pre": func() -> void: q6.pieces = 6,
			"lay": func() -> void:
				var w = _foes(["mistwolf"])
				if not w.is_empty():
					w[0].world = M._spot_near(M._way.at, 7.0, w[0].world)
					w[0].dead = true
					q6.killed(w[0])
				await _run(0.8),
			"his": func() -> bool: return (int(q6.pieces) & 1) != 0},
		{"tag": "f11_bell_clapper", "fl": 11, "keep": [], "id": "q11:clapper", "again": [],
			"relay": func() -> String:
				var b = M.bells
				if b == null or str(b.phase) == "":
					return "no Bells on this laying"
				if str(b.phase) == "won":
					return "its Bells already won"
				b._won(M._spot_near(M._way.at, 7.0, M._way.at))
				await _run(0.6)
				return "its Bells there again (%s), won again" % b.phase,
			"lay": func() -> void:
				var b = M.bells
				if b != null and str(b.phase) != "":
					b._won(M._spot_near(M._way.at, 7.0, M._way.at))
				else:
					q11.bells_won(M._spot_near(M._way.at, 7.0, M._way.at))
				await _run(0.6),
			"his": func() -> bool: return q11.clapper == "got"},
		{"tag": "f12_criers_voice", "fl": 12, "keep": [], "id": "q11:jar", "again": [], "relay": none, "lay": nothing,
			"his": func() -> bool: return q11.jar == "got"},
		{"tag": "f12_captains_voice", "fl": 12, "keep": [], "id": "q16:jar", "again": [], "relay": none, "lay": nothing,
			"his": func() -> bool: return q16.captain_jar == "got"},
		{"tag": "f13_unstruck_page", "fl": 13, "keep": ["palimpsest", "scraper", "quill"], "id": "q11:page", "again": ["palimpsest", "scraper", "quill"], "relay": none,
			"lay": func() -> void:
				q11.jar = "given"
				await _fell(["palimpsest", "scraper", "quill"]),
			"his": func() -> bool: return (int(q11.pages) & 1) != 0},
		{"tag": "f14_unstruck_page", "fl": 14, "keep": ["physician"], "id": "q11:page", "again": ["physician"], "relay": none,
			"lay": func() -> void: await _fell(["physician"]),
			"his": func() -> bool: return (int(q11.pages) & 2) != 0},
		{"tag": "f15_unstruck_page", "fl": 15, "keep": [], "id": "q11:page", "again": [], "relay": none, "lay": nothing,
			"his": func() -> bool: return (int(q11.pages) & 4) != 0},
		{"tag": "f17_songbirds_key", "fl": 17, "keep": ["prince"], "id": "q16:key", "again": ["prince"], "relay": none,
			"lay": func() -> void: await _fell(["prince"]),
			"his": func() -> bool: return (int(q16.bird_parts) & int(q16.Q["bits"]["key"])) != 0},
		{"tag": "f18_songbirds_spring", "fl": 18, "keep": ["gqueen"], "id": "q16:spring", "again": ["gqueen"], "relay": none,
			"lay": func() -> void: await _fell(["gqueen"]),
			"his": func() -> bool: return (int(q16.bird_parts) & int(q16.Q["bits"]["spring"])) != 0},
		{"tag": "f19_songbird", "fl": 19, "keep": ["gking"], "id": "q16:bird", "again": ["gking"], "relay": none,
			"lay": func() -> void: await _fell(["gking"]),
			"his": func() -> bool: return (int(q16.bird_parts) & int(q16.Q["bits"]["body"])) != 0},
	]
	var only: Array = Array(M._arg("wayopen").split(",", false))
	for c in cases:
		if only.is_empty() or only.has(c["tag"]):
			await _piece(c)
	# (floor 9, a piece still carried: the Troll Chieftain's, he alive: (a) home; back down, carried again)
	if only.is_empty() or only.has("f09_ward_stone_piece_carried"):
		await _carried()
	# (HOME IS NO WAY ROUND THE STAIRS: the real chains, main.gd way_backs)
	if only.is_empty() or only.has("chains"):
		await _chains()
	print("WAYOPEN TABLE floor|piece|a|b|c|d")
	for r in table:
		print("WAYOPEN TABLE " + r)
	print("WAYOPEN DONE (switch %s): %d pieces, %d WRONG" % [sw, n, wrong])


## Floor 9, the Troll Chieftain's piece still carried by him alive: (a) the waypoint home; (b) back down, carried again by him, and
## dropped as he falls, marked, taken; (c) the way on refuses while he carries it; (d) his after a trip.
func _carried() -> void:
	var q6 = M.quest610
	var ok := {"a": false, "b": false, "c": false, "d": false}
	var notes: Array = []
	var fl := 9
	# (the other two his: the Chieftain's alone at stake)
	q6.pieces = 5
	M.way_depth = 9
	M.way_back = 0
	if true:
		await M.go_to("floor9", "down")
		await _settle()
		await _run(1.0)
	await _quiet(["warchief"], true)
	var by := _of("q6:carried:1")
	notes.append("laid: %s" % [by.map(func(p): return "%s carried by %s" % [p["id"], p["carrier"]])])
	if by.is_empty():
		_row("f09_ward_stone_piece_carried", fl, ok, notes + ["the Chieftain's piece not carried (his %s)" % [(int(q6.pieces) & 2) != 0]])
		return
	var c1: bool = G.refuse()
	var a: Array = await _home()
	ok["a"] = (a[0] and a[1] == "") if QG.WAYHOME_OPEN else (not a[0] and a[1] != "")
	notes.append("(a) home %s, said '%s'" % [a[0], a[1]])
	if not M.is_home(M.place):
		await M.go_to("town", "start")
		await _settle()
		await _run(0.8)
	var back: bool = await _back(fl)
	var again := _of("q6:carried:1")
	var c2: bool = not again.is_empty() and G.refuse()
	var marked := not again.is_empty() and _marked(again[0]["at"])
	await _fell(["warchief"])
	var lies := _lying("q6:piece")
	var marked2 := not lies.is_empty() and _marked(lies[0]["at"])
	var took := await _take("q6:piece")
	var his: bool = (int(q6.pieces) & 2) != 0
	ok["b"] = back and not again.is_empty() and marked and not lies.is_empty() and marked2 and took and his
	ok["c"] = c1 and c2
	notes.append("(b) back down %s: carried again %s (marked where he is %s); he fallen, it lies %s (marked %s); taken %s, his %s" % [back, not again.is_empty(), marked, not lies.is_empty(), marked2, took, his])
	notes.append("(c) the way on while carried %s, back down %s" % [c1, c2])
	var a2: Array = await _home()
	if not a2[0]:
		await M.go_to("town", "start")
		await _settle()
		await _run(0.8)
	var back2: bool = await _back(fl)
	ok["d"] = back2 and (int(q6.pieces) & 2) != 0 and _of("q6:carried:1").is_empty() and _lying("q6:piece").filter(func(p): return true).size() == _lying("q6:piece").size()
	var ch := _foes(["warchief"]).filter(func(o): return o.has_meta("piece") and int(o.get_meta("piece")) == 1)
	ok["d"] = ok["d"] and ch.is_empty()
	notes.append("(d) back down again %s: his %s; the Chieftain carries it again %s" % [back2, (int(q6.pieces) & 2) != 0, not ch.is_empty()])
	_row("f09_ward_stone_piece_carried", fl, ok, notes)


## HOME IS NO WAY ROUND THE STAIRS (main.gd way_backs), along the game's own chains; one line each, WAYOPEN chain<k>.
func _chain(k: String, ok: bool, what: String) -> void:
	n += 1
	if not ok:
		wrong += 1
	chain_rows.append("%s|%s" % [k, ok])
	print("WAYOPEN chain%s %s: %s (home's list %s, way depth %d)" % [k, "OK" if ok else "WRONG", what, M.way_backs, M.way_depth])


func _says() -> String:
	h.world = M._way.at
	h._place()
	await _run(0.5)
	return str(M.prompt()[0])


## Floor 10 come into as by its stairs (the deepest he has reached), its boss felled by the game's own death (way depth 11 by
## ways.gd itself), its stronghold won: a muster roll page lying, not his.
func _ten() -> void:
	var q6 = M.quest610
	q6.roll_pages = 0
	M.way_backs = []
	M.way_depth = 10
	await M.go_to("floor10", "down")
	await _settle()
	await _run(1.0)
	await _quiet([], false)
	var bosses: Array = M._monsters.list.filter(func(o): return is_instance_valid(o) and o.boss and not o.dead).map(func(o): return str(o.kind))
	await _fell(bosses)
	await _run(1.0)
	if q6.holds != null and is_instance_valid(q6.holds) and not q6.holds.st.is_empty():
		q6.holds._won(0)
	await _run(0.8)


func _chains() -> void:
	var on: bool = QG.WAYHOME_OPEN
	var q6 = M.quest610
	var q11 = M.quest1115
	var Save := preload("res://scripts/save.gd")
	# (1) floor 10's page left; by the carts to 11, the clapper left; home's waypoint to 10, then 11
	await _ten()
	var page := _lying("q6:roll")
	_chain("1a", M.way_depth == 11 and not page.is_empty() and M.ways.state == "open", "floor 10, its boss felled (%s): way depth %d, the way on %s, a page lying %s" % [M.place, M.way_depth, M.ways.state, not page.is_empty()])
	var a: Array = await _home()
	var says := await _says()
	if on:
		_chain("1b", a[0] and M.place == "camp" and M.way_backs == [10] and says.ends_with("dungeon 10"), "the waypoint home: to %s, said '%s'; its waypoint says '%s'" % [M.place, a[1], says])
	else:
		_chain("1b", not a[0] and a[1] != "" and M.way_backs.is_empty(), "switch off: the waypoint home refused: '%s'" % a[1])
		await M.go_to("camp", "start")
		await _settle()
		await _run(0.8)
		says = await _says()
		_chain("1c", says.ends_with("dungeon 11") and M.way_backs.is_empty(), "switch off: (were he home) the camp's waypoint says '%s', as on 14 Dec" % says)
	# (the carts: the camp's way on to floor 11, open to him the first time he walks toward it: city_more.gd)
	var carts: bool = M.town != null and M.town.city_more != null and is_instance_valid(M.town.city_more)
	await M.go_to("floor11", "down")
	await _settle()
	await _run(1.0)
	await _quiet([], false)
	q11.clapper = ""
	if M.bells != null and str(M.bells.phase) != "" and str(M.bells.phase) != "won":
		M.bells._won(M._spot_near(M._way.at, 7.0, M._way.at))
	else:
		q11.bells_won(M._spot_near(M._way.at, 7.0, M._way.at))
	await _run(0.8)
	var clap := _lying("q11:clapper")
	a = await _home()
	says = await _says()
	if on:
		_chain("1c", not clap.is_empty() and a[0] and M.way_backs.has(10) and M.way_backs.has(11) and says.ends_with("dungeon 10"),
			"by the carts (the camp's carts there %s, city_carts %s) to 11, the clapper lying %s, home by the waypoint %s: its waypoint STILL says '%s'" % [carts, M.loot.city_carts, not clap.is_empty(), a[0], says])
		var back: bool = await _back(10)
		var ten_off: bool = not M.way_backs.has(10)
		if q6.holds != null and is_instance_valid(q6.holds) and not q6.holds.st.is_empty() and not bool(q6.holds.st[0]["won"]):
			q6.holds._won(0)
		await _run(0.8)
		var took: bool = await _take("q6:roll")
		took = took or q6.roll_pages >= 1
		var bosses: Array = M._monsters.list.filter(func(o): return is_instance_valid(o) and o.boss and not o.dead).map(func(o): return str(o.kind))
		await _fell(bosses)
		await _run(1.0)
		var tiles: Array = M.ways.onward_tiles("way") if M.ways.has_method("onward_tiles") else []
		var into: Vector2 = Vector2(float(tiles[0] % M.map.w) + 0.5, float(tiles[0] / M.map.w) + 0.5) if not tiles.is_empty() else Vector2(float(M.ways._w["onward"]["x"]), float(M.ways._w["onward"]["y"]))
		h.world = into
		h._place()
		await _run(3.0, func(): return M.is_home(M.place))
		await _settle()
		await _run(0.6)
		var home_by_way_on: String = M.place
		says = await _says()
		_chain("1d", back and ten_off and took and home_by_way_on == "camp" and M.way_backs == [11] and says.ends_with("dungeon 11"),
			"down to 10 %s (off the list %s), the page taken %s, on by its way on to %s: its waypoint says '%s'" % [back, ten_off, took, home_by_way_on, says])
		var back11: bool = await _back(11)
		var relaid := ""
		if _lying("q11:clapper").is_empty():
			if M.bells != null and str(M.bells.phase) != "" and str(M.bells.phase) != "won":
				M.bells._won(M._spot_near(M._way.at, 7.0, M._way.at))
				relaid = "its Bells won again: "
			await _run(0.8)
		_chain("1e", back11 and not _lying("q11:clapper").is_empty() and M.way_backs.is_empty(), "down to 11 %s: %sthe clapper there again %s" % [back11, relaid, not _lying("q11:clapper").is_empty()])
		await _take("q11:clapper")
	# (2) floor 10's page left by a fall: the save the fall writes (main.gd wake_save), read back as he wakes
	await _ten()
	var before: Array = M.way_backs.duplicate()
	var w: Dictionary = M.wake_save()
	Save.restore_run(M, w)
	var at: Array = M.open_at()
	await M.go_to(at[0], at[1])
	await _settle()
	await _run(0.8)
	says = await _says()
	if on:
		_chain("2", not before.has(10) and (w.get("wayBack", []) as Array).has(10) and says.ends_with("dungeon 10"), "fallen on 10 with the page lying: the save he wakes from has %s (home's list before the fall %s); he wakes in %s, its waypoint says '%s'" % [w.get("wayBack"), before, M.place, says])
	else:
		_chain("2", (w.get("wayBack", []) as Array).is_empty(), "switch off: the save he wakes from has %s; he wakes in %s, its waypoint says '%s'" % [w.get("wayBack"), M.place, says])
	# (3) the app closed on floor 10 with the page lying: the save written there, read back as it opens again
	await _ten()
	before = M.way_backs.duplicate()
	var r: Dictionary = Save.run_of(M).duplicate(true)
	Save.restore_run(M, r)
	at = M.open_at()
	await M.go_to(at[0], at[1])
	await _settle()
	await _run(0.8)
	says = await _says()
	if on:
		_chain("3", not before.has(10) and (r.get("wayBack", []) as Array).has(10) and says.ends_with("dungeon 10"), "the app closed on 10, the page lying: saved %s, not kept in the game (%s); opened again in %s, its waypoint says '%s'" % [r.get("wayBack"), before, M.place, says])
	else:
		_chain("3", (r.get("wayBack", []) as Array).is_empty(), "switch off: saved %s; opened in %s, its waypoint says '%s'" % [r.get("wayBack"), M.place, says])
	# (4) floor 13's page left; up the camp's hill stair to 16 (not refused); home from 16: its waypoint still to 13
	M.way_backs = []
	q11.jar = "given"
	q11.pages = 0
	M.loot.words_home = true
	M.loot.hill_stair = true
	M.way_depth = 16
	await M.go_to("floor13", "down")
	await _settle()
	await _run(1.0)
	await _quiet(["palimpsest", "scraper", "quill"], true)
	await _fell(["palimpsest", "scraper", "quill"])
	var pg := _lying("q11:page")
	a = await _home()
	if not M.is_home(M.place):
		await M.go_to("camp", "start")
		await _settle()
		await _run(0.8)
	h.world = Vector2(28.4, 13.9)
	h._place()
	await _run(2.5, func(): return M.place != "camp")
	await _settle()
	await _run(0.8)
	var up: String = M.place
	var a16: Array = await _home()
	says = await _says()
	if on:
		_chain("4", not pg.is_empty() and a[0] and up == "floor16" and a16[0] and M.way_backs == [13] and says.ends_with("dungeon 13"),
			"13's page lying %s, home %s; up the hill stair: on %s (not refused); home from 16 %s: its waypoint says '%s'" % [not pg.is_empty(), a[0], up, a16[0], says])
	else:
		_chain("4", not a[0] and M.way_backs.is_empty(), "switch off: the waypoint home from 13 refused %s ('%s'); nothing on home's list" % [not a[0], a[1]])
	M.way_backs = []
	# (5) floor 10's way on when home is the rim (endless open, floor 10 on home's list): where he comes in
	if on:
		var was_endless: int = M.endless
		M.endless = 1
		await _ten()
		var tiles: Array = M.ways.onward_tiles("way") if M.ways.has_method("onward_tiles") else []
		var into: Vector2 = Vector2(float(tiles[0] % M.map.w) + 0.5, float(tiles[0] / M.map.w) + 0.5) if not tiles.is_empty() else Vector2(float(M.ways._w["onward"]["x"]), float(M.ways._w["onward"]["y"]))
		for i in 3:
			if _lying("q6:roll").is_empty():
				break
			await _take("q6:roll")
		h.world = into
		h._place()
		await _run(3.0, func(): return M.is_home(M.place))
		await _settle()
		await _run(0.8)
		var stand_ok: bool = M.map != null and M.map.walkable(floori(h.world.x), floori(h.world.y))
		_chain("5", M.place == M.home_place() and M.place == "rim" and stand_ok, "home the rim (endless %d): floor 10's way on takes him to %s, standing at %s on open ground %s (came in by the gate %s)" % [M.endless, M.place, h.world, stand_ok, M.came_in_gate])
		M.endless = was_endless
