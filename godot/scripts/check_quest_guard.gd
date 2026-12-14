## QUEST PIECES NOT LEFT BEHIND, THE PICTURES AND THE PROOF (quest_guard.gd QUEST_PIECE_GUARD; `--only=questguard --questguard=1
## --shots=<dir> --touch=1 --phone=1266x585`, with `--fixed-fps 30`). His words, 10 Dec 2026: “Make sure they don’t miss the quest
## item.  It needs a label, the correct color, a quest banner.  Don’t let them leave the level without getting the quest piece”.
##   First, the switch off (floor 3, the Stoker's gear lying): nothing of it, and the waypoint takes him home as before.
##   Then the switch on, for every quest piece, on its own floor, laid as the game lays it (its own drop, or its foe fallen): it lies
##   NAMED over it in the quests' GREEN with its shaft (the Meldstone in its cyan), its BANNER up at the top, the quest's LINE on the
##   left, its MARK on the map; the way out tried (the waypoint home; on 17, 18 and 19 the way on as the floor's boss falls): REFUSED,
##   a line saying why, its banner raised again; picked up, the way out tried again: TAKEN. Floor 9: a piece still carried by the
##   Mist Wolf refuses too. Floor 11: a piece where he cannot walk to comes to him as he is refused (no trap).
##   With quest_guard.gd WAYHOME_OPEN on (his word of 13 Dec 2026; `--wayhomeopen=0` for today's 13 Dec game), the waypoint home is
##   never held: where it would have been refused, the guard is asked as the waypoint asks it (not held, nothing said) and then as
##   the way on asks it (REFUSED, the line, the banner again).
##   Pictures of each as it lies and of each refusal; a line a step (QUESTGUARD nn OK or WRONG); the last line QUESTGUARD: N checks,
##   M wrong.
extends RefCounted

const QG := preload("res://scripts/quest_guard.gd")
const QuestLook := preload("res://scripts/quest_look.gd")
const Loot := preload("res://scripts/loot.gd")
const Stoker := preload("res://scripts/stoker.gd")
const KB := preload("res://scripts/keybearers.gd")
const Iso := preload("res://scripts/iso.gd")
const JarSeen := preload("res://scripts/jar_seen.gd")

var M
var h
var G
var dir := ""
var n := 0
var bad: Array = []
var shot := 0


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("QUESTGUARD %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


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


func _snap(name: String) -> void:
	shot += 1
	if dir != "":
		await M._snap("%s/qg_%02d_%s.png" % [dir, shot, name])


## A floor come into: seen whole, alone with him but for `keep` kinds (asleep), its name card gone.
func _floor(fl: int, keep: Array = []) -> void:
	if M.place != "floor%d" % fl:
		await M.go_to("floor%d" % fl, "down")
	await _run(1.0)
	if M.sight != null:
		M.sight.see_all()
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o) and not keep.has(str(o.kind)):
			M._monsters.list.erase(o)
			o.queue_free()
	for o in M._monsters.list:
		if is_instance_valid(o):
			o.state = "sleep"
	if M._hud != null:
		M._hud.floor_card = {}
	await _run(0.3)


func _foe(kind: String):
	for o in M._monsters.list:
		if is_instance_valid(o) and str(o.kind) == kind and not o.dead:
			return o
	return null


## Where to lay a piece: open floor 7 tiles off the waypoint (out of its pull from there).
func _spot() -> Vector2:
	return M._spot_near(M._way.at, 7.0, M._way.at)


func _piece(id_start: String) -> Dictionary:
	for p in G.pieces():
		if str(p["id"]).begins_with(id_start):
			return p
	return {}


## Every name standing over a quest piece now: the loot.gd _Tag nodes in the place.
func _tags() -> Array:
	var out: Array = []
	for nd in M._place.find_children("*", "Node2D", true, false):
		if nd is Loot._Tag and nd.is_visible_in_tree():
			out.append(nd)
	return out


## Its name over it: [found, the colour right, its shaft beside it].
func _named(text: String, want: Color) -> Array:
	for t in _tags():
		if t.text == text:
			var shaft := false
			for c in t.get_parent().get_children():
				if c is QuestLook._Shaft:
					shaft = true
			return [true, t.color.is_equal_approx(want), shaft]
	return [false, false, false]


func _top() -> String:
	var b: Dictionary = M.guide.banner(false)
	return "%s / %s" % [b.get("text", ""), b.get("sub", "")] if not b.is_empty() else ""


func _left() -> Array:
	return M.guide.quest_log().map(func(q): return "%s: %s" % [q[0], q[1]])


func _marked(at: Vector2, icon: String) -> bool:
	for m in M._mini._marks():
		if m.size() > 6 and str(m[6]) == icon and int(m[0]) == floori(at.x) and int(m[1]) == floori(at.y):
			return true
	return false


## THE PIECE LYING: named, green, its banner up, its line on the left, its mark on the map.
func _lies(tag: String, id: String, label: String, title: String, name: String, look := QuestLook.GREEN, top := "", own_left := false) -> void:
	var p := _piece(id)
	if p.is_empty():
		_line(false, "%s: no quest piece '%s' lying (%s)" % [tag, id, G.pieces().map(func(q): return q["id"])])
		return
	# (out of the pull of what comes to him, PULL 3.2 tiles, and in his sight)
	h.world = M._spot_near(p["at"], 4.5, h.world)
	h._place()
	await _run(1.2)
	p = _piece(id)
	if p.is_empty():
		_line(false, "%s: '%s' gone before it was looked at" % [tag, id])
		return
	var nm := _named(label, look)
	var green_shaft: bool = nm[2] if look == QuestLook.GREEN else true
	_line(nm[0] and nm[1] and green_shaft, "%s: '%s' over it (found %s, its colour #%s %s, its shaft %s)" % [tag, label, nm[0], look.to_html(false), nm[1], nm[2]])
	var want_top := top if top != "" else "%s / Pick up the %s." % [title, name]
	_line(_top() == want_top, "%s: the banner at the top '%s' (wanted '%s')" % [tag, _top(), want_top])
	var want_left := "%s: Pick up the %s." % [title, name] if not own_left else ""
	_line(want_left == "" or _left().has(want_left), "%s: on the left %s" % [tag, _left()])
	_line(_marked(p["at"], "quest") or (id == "q16:bird" and _marked(p["at"], "bird")), "%s: its mark on the map at %s" % [tag, Vector2i(floori(p["at"].x), floori(p["at"].y))])
	await _snap("%s_lying" % tag)


## THE WAYPOINT HOME TRIED: refused while it lies (the line, the banner again), or taken.
## (THE WAYPOINT HOME IS NEVER HELD, quest_guard.gd WAYHOME_OPEN, on: the waypoint home is never refused, so `refused` asks it of
## the guard as the waypoint asks it (not held, nothing said, nothing counted), then the way on as ways.gd asks it (refused, the
## line, the banner again), so that he stays on the floor for what follows; check_way_open.gd walks him home and back for each.)
func _waypoint(tag: String, refused: bool, line := "", title := "", pic := true) -> void:
	var was: String = M.place
	var n0: int = G.refused
	if refused and G.WAYHOME_OPEN:
		var l0: String = G.last_line
		var home_held: bool = G.refuse(true)
		var quiet: bool = G.refused == n0 and G.last_line == l0
		await M.get_tree().process_frame
		await M.get_tree().process_frame
		await M.get_tree().process_frame
		var on_held: bool = G.refuse()
		await _run(0.3)
		var said_on: String = M._said_or_heard(line if line != "" else G.last_line)
		_line(not home_held and quiet and on_held and G.refused == n0 + 1 and said_on != "" and (line != "" or said_on.ends_with("still carries a WARD-STONE PIECE.")) and (title == "" or _top().begins_with(title)),
			"%s: (WAYHOME_OPEN on) the waypoint home not held (%s, nothing said %s); the way on held: '%s'; at the top '%s'" % [tag, "held" if home_held else "not held", quiet, said_on, _top()])
		if pic:
			await _snap("%s_refused_way_on" % tag)
		return
	M._way.awake = true
	h.world = M._way.at
	h._place()
	await _run(0.2)
	await M._way.warp()
	await _run(0.9, func(): return M.place != was)
	if refused:
		await _run(0.3)
		var said: String = M._said_or_heard(line if line != "" else G.last_line)
		_line(M.place == was and G.refused == n0 + 1 and said != "" and (line != "" or said.ends_with("still carries a WARD-STONE PIECE.")) and (title == "" or _top().begins_with(title)),
			"%s: the waypoint home refused (still on %s): '%s'; at the top '%s'" % [tag, M.place, said, _top()])
		if pic:
			await _snap("%s_refused_waypoint" % tag)
	else:
		_line(M.place != was and M.is_home(M.place), "%s: all picked up, the waypoint takes him home (%s to %s)" % [tag, was, M.place])
		await _run(0.6)


## Picked up: walked to, it is his, and no piece of it lies.
func _pick(tag: String, id: String, said: String) -> void:
	var p := _piece(id)
	if p.is_empty():
		_line(false, "%s: nothing to pick up" % tag)
		return
	var before := _count(id)
	h.world = p["at"]
	h._place()
	await _run(2.5, func(): return _count(id) < before)
	await _run(0.3)
	_line(_count(id) == before - 1 and (said == "" or M._said_or_heard(said) != ""), "%s: picked up (%d of it lying, now %d): '%s'" % [tag, before, _count(id), M._said_or_heard(said) if said != "" else ""])


func _count(id_start: String) -> int:
	return G.pieces().filter(func(q): return str(q["id"]).begins_with(id_start)).size()


func run(main, hero, out: String) -> void:
	M = main
	h = hero
	dir = out
	G = M.quest_guard
	var loot = M.loot
	var was_on: bool = QG.QUEST_PIECE_GUARD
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
	M.quest610.feather = "given"
	M.quest610.city_seen = true
	M.quest610.pieces = 0
	M.quest610.roll_pages = 0
	M.quest1115.jar = "asked"
	M.quest1115.pages = 0
	M.quest1115.clapper = ""
	M.quest1620.bird = "asked"
	M.quest1620.bird_parts = 0
	M.quest1620.captain_jar = ""
	print("QUESTGUARD the switch QUEST_PIECE_GUARD is %s in the game (as run)" % ("on" if was_on else "off"))

	# --- THE SWITCH OFF: floor 3, the Stoker fallen, his gear lying: nothing of it; the waypoint home as ever
	QG.QUEST_PIECE_GUARD = false
	await _floor(3, ["stoker"])
	var keeper = _foe("stoker")
	if keeper != null:
		keeper.hurt(1e9)
	await _run(Stoker.DIES_LONG + 0.4)
	var gear = null
	for g in M._monsters.perils.get_children():
		if g is Stoker.Gear:
			gear = g
	_line(gear != null and G.pieces().is_empty() and not G.refuse() and not _marked(gear.at if gear != null else Vector2.ZERO, "quest"),
		"switch off: the gear lies (%s), no quest piece counted, nothing refused, no mark" % [gear != null])
	await _waypoint("off", false)

	# --- THE SWITCH ON
	QG.QUEST_PIECE_GUARD = true
	# FLOOR 3: THE CRANK GEAR (its own banner and line, furnace.gd's steps)
	await _floor(3, ["stoker"])
	keeper = _foe("stoker")
	if keeper != null:
		h.world = M._spot_near(keeper.world, 6.0, h.world)
		await _run(0.4)
		keeper.hurt(1e9)
	await _run(Stoker.DIES_LONG + 0.4)
	await _lies("f03_crank_gear", "gear", "Crank gear", "THE FURNACE", "crank gear", QuestLook.GREEN, "Grab the CRANK GEAR. / ", true)
	_line(_left().has("THE FURNACE: Grab the crank gear."), "f03_crank_gear: on the left, its own step %s" % [_left()])
	await _waypoint("f03_crank_gear", true, "The CRANK GEAR still lies on this floor.", "THE FURNACE")
	await _pick("f03_crank_gear", "gear", "")
	_line(loot.furnace == "gear", "f03_crank_gear: the gear his (furnace '%s')" % loot.furnace)
	await _waypoint("f03_crank_gear", false)

	# FLOOR 5: THE TEMPLE KEYS, THE MELDSTONE
	await _floor(5)
	var s := _spot()
	for i in 2:
		var key := KB.TempleKey.new()
		key.mgr = M._monsters
		# (each where its bearer fell, apart, as the two fall in the mine's side rooms or before the door)
		key.at = s if i == 0 else M._spot_near(s, 3.0, s)
		key.from = key.at
		M._monsters.stands.add_child(key)
	await _run(1.0)
	await _lies("f05_temple_key", "key:", "Temple key", "THE TEMPLE DOOR", "temple key")
	await _waypoint("f05_temple_key", true, "The TEMPLE KEY still lies on this floor.", "THE TEMPLE DOOR")
	await _pick("f05_temple_key", "key:", "A key to the temple door")
	await _pick("f05_temple_key_2", "key:", "Both keys")
	h.world = M._way.at
	h._place()
	loot.meldstone_rises(_spot())
	await _run(Loot.STONE_WAIT + 2.0)
	await _lies("f05_meldstone", "stone", "Meldstone", "THE MELDSTONE", "Meldstone", Loot.MELD_COLOR)
	await _waypoint("f05_meldstone", true, "The MELDSTONE still lies on this floor.", "THE MELDSTONE")
	await _pick("f05_meldstone", "stone", "You take the MELDSTONE")
	await _run(1.5)
	await _waypoint("f05", false)

	# FLOOR 6: A PAGE OF THE MUSTER ROLL (a stronghold won)
	await _floor(6)
	M.quest610.roll_page_at(_spot())
	await _run(0.6)
	await _lies("f06_muster_roll_page", "q6:roll", "Muster roll page", "THE MUSTER ROLL", "muster roll page")
	await _waypoint("f06_muster_roll_page", true, "The MUSTER ROLL PAGE still lies on this floor.", "THE MUSTER ROLL")
	await _pick("f06_muster_roll_page", "q6:roll", "")
	await _waypoint("f06", false)

	# FLOOR 9: THE WARD-STONE'S PIECES, carried by the Mist Wolf, the Troll Chieftain and the Hollow Stag
	await _floor(9, ["mistwolf", "warchief", "stag"])
	var carried: int = G.pieces().filter(func(p): return p["carrier"] != "").size()
	_line(carried >= 1, "f09: pieces still carried on the floor: %s" % [G.pieces().map(func(p): return "%s by %s" % [p["id"], p["carrier"]])])
	var wolf = _foe("mistwolf")
	if wolf != null:
		_line(_marked(wolf.world, "quest"), "f09: the Mist Wolf's piece marked on the map where he is")
	await _waypoint("f09_carried", true, "", "THE WARD-STONE")
	var first := true
	for kind in ["mistwolf", "warchief", "stag"]:
		var f = _foe(kind)
		if f == null:
			continue
		f.world = M._spot_near(M._way.at, 7.0, f.world)
		h.world = M._way.at
		h._place()
		f.dead = true
		M.quest610.killed(f)
		await _run(0.6)
		if first:
			first = false
			await _lies("f09_ward_stone_piece", "q6:piece", "Ward-stone piece", "THE WARD-STONE", "ward-stone piece")
			await _waypoint("f09_ward_stone_piece", true, "The WARD-STONE PIECE still lies on this floor.", "THE WARD-STONE")
		await _pick("f09_ward_stone_piece_" + kind, "q6:piece", "You take a piece of the WARD-STONE")
	_line(M.quest610.taken() == 3, "f09: the ward-stone's three pieces his (%d)" % M.quest610.taken())
	await _waypoint("f09", false)

	# FLOOR 11: THE BELL CLAPPER (the Bells won); and one where he cannot walk to, that comes to him
	await _floor(11)
	M.quest1115.bells_won(_spot())
	await _run(0.6)
	await _lies("f11_bell_clapper", "q11:clapper", "Bell clapper", "THE CLAPPER", "bell clapper")
	await _waypoint("f11_bell_clapper", true, "The BELL CLAPPER still lies on this floor.", "THE CLAPPER")
	await _pick("f11_bell_clapper", "q11:clapper", "You take the CLAPPER")
	var deep = _walled()
	_line(deep != null, "f11: a place no one can walk to, at %s" % [deep])
	if deep != null:
		M.quest1115.clapper = ""
		M.quest1115._thing("clapper", deep, 0)
		await _run(0.3)
		_line(not G._reachable(deep, M.quest1115.PULL), "f11: a clapper laid where he cannot walk to (%s)" % [deep])
		await _waypoint("f11_out_of_reach", true, "The BELL CLAPPER still lies on this floor.", "", false)
		await _run(1.5, func(): return _piece("q11:clapper").is_empty())
		_line(G.brought.has("q11:clapper:0") and _piece("q11:clapper").is_empty() and M._said_or_heard("The BELL CLAPPER comes to you.") != "",
			"f11: refused, it came to him and is his: '%s'" % M._said_or_heard("The BELL CLAPPER comes"))
		await _snap("f11_out_of_reach_came_to_him")
	await _waypoint("f11", false)

	# FLOOR 12: THE CRIER'S VOICE, THE CAPTAIN'S VOICE (the floor's own jars)
	await _floor(12)
	await _jar_seen("f12_criers_voice", "q11:jar", "The Crier's voice")
	await _lies("f12_criers_voice", "q11:jar", "The Crier's voice", "THE CRIER'S VOICE", "Crier's voice")
	await _waypoint("f12_criers_voice", true, "The CRIER'S VOICE still lies on this floor.", "THE CRIER'S VOICE")
	await _jar("f12_criers_voice", "q11:jar", "The Crier's voice", "You take the CRIER'S VOICE")
	await _jar_seen("f12_captains_voice", "q16:jar", "The captain's voice")
	await _lies("f12_captains_voice", "q16:jar", "The captain's voice", "THE KNIGHT-CAPTAIN", "captain's voice")
	await _waypoint("f12_captains_voice", true, "The CAPTAIN'S VOICE still lies on this floor.", "THE KNIGHT-CAPTAIN")
	await _jar("f12_captains_voice", "q16:jar", "The captain's voice", "You take the KNIGHT-CAPTAIN'S VOICE")
	await _waypoint("f12", false)

	# FLOORS 13, 14, 15: THE UNSTRUCK PAGES (the pair's, the Physician's, the stacks')
	M.quest1115.jar = "given"
	for fl in [13, 14, 15]:
		await _floor(fl)
		if fl != 15:
			M.quest1115._drop_page(fl - 13, _spot())
			await _run(0.6)
		await _lies("f%d_unstruck_page" % fl, "q11:page", "Unstruck page", "THE UNSTRUCK PAGES", "unstruck page")
		await _waypoint("f%d_unstruck_page" % fl, true, "The UNSTRUCK PAGE still lies on this floor.", "THE UNSTRUCK PAGES", fl != 14)
		await _pick("f%d_unstruck_page" % fl, "q11:page", "UNSTRUCK PAGE")
		await _waypoint("f%d" % fl, false)

	# FLOORS 17, 18, 19: THE SONGBIRD'S KEY, ITS SPRING, THE BIRD, each as the floor's boss falls; the way on refused, then taken
	await _floor(17, ["prince"])
	await _boss_down("prince")
	await _lies("f17_songbirds_key", "q16:key", "Songbird's key", "THE SONGBIRD", "songbird's key")
	# (not told the way on is open while the key lies: the line held till it is his)
	await _run(8.0, func(): return M.ways.state == "open")
	_line(M.ways.state == "open" and G._way_held != "" and M._said_or_heard(M.ways.ON_OPEN) == "",
		"f17: the way on open, the key lying: its line held ('%s' said: '%s')" % [G._way_held, M._said_or_heard(M.ways.ON_OPEN)])
	await _way_on("f17_songbirds_key", true, "The SONGBIRD'S KEY still lies on this floor.")
	_line(M._said_or_heard(M.ways.ON_OPEN) == "", "f17: refused, and not told the way is open ('%s')" % M._said_or_heard(M.ways.ON_OPEN))
	await _pick("f17_songbirds_key", "q16:key", "You take the songbird's key")
	await _run(0.3)
	_line(G._way_held == "" and M._said_or_heard(M.ways.ON_OPEN) != "", "f17: the key his: now told '%s'" % M._said_or_heard(M.ways.ON_OPEN))
	await _snap("f17_key_taken_way_open")
	await _way_on("f17", false, "", "floor18")
	if M.place == "floor18":
		await _floor(18, ["gqueen"])
		await _boss_down("gqueen")
		await _lies("f18_songbirds_spring", "q16:spring", "Songbird's spring", "THE SONGBIRD", "songbird's spring")
		await _way_on("f18_songbirds_spring", true, "The SONGBIRD'S SPRING still lies on this floor.")
		await _pick("f18_songbirds_spring", "q16:spring", "You take the songbird's spring")
		await _way_on("f18", false, "", "floor19")
	if M.place == "floor19":
		# (never yet up the Quiet Tower: from the Keep the way on takes him home, its door shut to one whose bird is not mended)
		M.way_depth = 19
		await _floor(19, ["gking"])
		await _boss_down("gking")
		await _lies("f19_songbird", "q16:bird", "The songbird", "THE SONGBIRD", "songbird", QuestLook.GREEN, "THE SONGBIRD / Pick up the King's broken songbird before the throne.")
		await _way_on("f19_songbird", true, "The SONGBIRD still lies on this floor.")
		var at = M.quest1620._bird_at
		if at != null:
			h.world = M._spot_near(at, 0.6, h.world)
			await _run(1.5, func(): return M.quest1620._bird_at == null)
		_line(M.quest1620.bird_parts == 7, "f19: the songbird his, all three (%d)" % M.quest1620.bird_parts)
		await _way_on("f19", false, "", M.home_place())
	QG.QUEST_PIECE_GUARD = was_on
	print("QUESTGUARD: %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " %s" % [bad]])


## A jar lying, seen with the switch OFF as on (jar_seen.gd, a fix for today's game): its name over it in the quests' green,
## its shaft, and the dark lifted round it (a light of the dark's at its body).
func _jar_seen(tag: String, id: String, label: String) -> void:
	var p := _piece(id)
	if p.is_empty():
		_line(false, "%s: no jar lying" % tag)
		return
	var was: bool = QG.QUEST_PIECE_GUARD
	QG.QUEST_PIECE_GUARD = false
	h.world = M._spot_near(p["at"], 4.5, h.world)
	h._place()
	await _run(1.0)
	var nm := _named(label, QuestLook.GREEN)
	var body: Vector2 = Iso.to_screen(p["at"].x, p["at"].y) - Vector2(0, JarSeen.LIFT * 2.0)
	var lit := false
	var m: ShaderMaterial = M.look._dark.material if M.look != null and M.look._dark != null else null
	if m != null:
		var at: PackedVector2Array = m.get_shader_parameter("spot_at")
		var rs: PackedVector2Array = m.get_shader_parameter("spot_rs")
		for i in mini(int(m.get_shader_parameter("spot_n")), at.size()):
			if at[i].distance_to(body) < 2.0 and rs[i].x >= JarSeen.LIGHT_R * 2.0 - 0.01 and rs[i].y >= JarSeen.LIGHT_A - 0.01:
				lit = true
	_line(nm[0] and nm[1] and nm[2] and lit and not _top().contains("Pick up"), "%s, the switch OFF: '%s' over it (found %s, green %s, its shaft %s), the dark lifted round it %s; no banner of the switch's ('%s')" % [tag, label, nm[0], nm[1], nm[2], lit, _top()])
	await _snap("%s_switch_off" % tag)
	QG.QUEST_PIECE_GUARD = was


## A jar walked up to: his, its name gone with it.
func _jar(tag: String, id: String, label: String, said: String) -> void:
	var p := _piece(id)
	if p.is_empty():
		_line(false, "%s: no jar" % tag)
		return
	h.world = M._spot_near(p["at"], 0.9, h.world)
	h._place()
	await _run(2.0, func(): return _piece(id).is_empty())
	await _run(0.3)
	_line(_piece(id).is_empty() and M._said_or_heard(said) != "" and _named(label, QuestLook.GREEN)[0] == false, "%s: walked up to: '%s'; its name gone" % [tag, M._said_or_heard(said)])


## The floor's boss falls where he stands (as a blow would leave him), and his piece drops (act3/quest1620.gd killed).
func _boss_down(kind: String) -> void:
	var b = _foe(kind)
	if b == null:
		_line(false, "no %s on %s" % [kind, M.place])
		return
	b.dead = true
	M.quest1620.killed(b)
	await _run(0.8)
	# (his piece out of the way on's pull, where it fell near it)
	var on: Dictionary = M.ways._w.get("onward", {})
	if not on.is_empty():
		var way := Vector2(float(on["x"]), float(on["y"]))
		for t in M.quest1620._things:
			if t["at"].distance_to(way) < 5.0:
				t["at"] = M._spot_near(way, 6.0, t["at"])
				t["node"].at = t["at"]
				t["node"].position = Iso.to_screen(t["at"].x, t["at"].y)
	_line(M.ways.state == "open", "%s fallen on %s: the way on open (%s)" % [kind, M.place, M.ways.state])


## THE WAY ON TRIED (walked into): refused while it lies, or taken to `to`.
func _way_on(tag: String, refused: bool, line: String, to := "") -> void:
	var on: Dictionary = M.ways._w.get("onward", {})
	var was: String = M.place
	var n0: int = G.refused
	h.world = Vector2(float(on["x"]), float(on["y"]))
	h._place()
	await _run(1.2, func(): return M.place != was)
	if refused:
		var said: String = M._said_or_heard(line)
		_line(M.place == was and G.refused == n0 + 1 and said != "", "%s: the way on walked into, refused (still on %s): '%s'; at the top '%s'" % [tag, M.place, said, _top()])
		await _snap("%s_refused_way_on" % tag)
		# (stepped off it again)
		h.world = M._spot_near(h.world, 3.0, h.world)
		h._place()
		await _run(0.3)
	else:
		await _run(1.5, func(): return M.place == to)
		_line(M.place == to, "%s: all picked up, the way on takes him on (%s to %s)" % [tag, was, M.place])


## A place on the floor no one can walk to: a tile 6 or more from any he can walk on (the solid rock round the floor).
func _walled():
	var map = M.map
	for ty in range(6, map.h - 6, 3):
		for tx in range(6, map.w - 6, 3):
			if map.walkable(tx, ty):
				continue
			var near := false
			for dy in range(-6, 7):
				for dx in range(-6, 7):
					if map.walkable(tx + dx, ty + dy):
						near = true
						break
				if near:
					break
			if not near:
				return Vector2(tx + 0.5, ty + 0.5)
	return null
