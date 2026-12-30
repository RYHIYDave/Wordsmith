## QUEST PIECES NOT LEFT BEHIND (QUEST_PIECE_GUARD). On 6 Dec 2026 he beat floor 19 with only two of the songbird's three pieces
## (a key or a spring missed on floor 17 or 18) and was stuck: no way leads back up to a floor once left. Asked how players should
## get back to cleared floors, his words, 10 Dec 2026: “Make sure they don’t miss the quest item.  It needs a label, the correct
## color, a quest banner.  Don’t let them leave the level without getting the quest piece”.
##   WHAT IS A QUEST PIECE HERE (pieces): what a quest carries on from the floor it lies on: the ward-stone's pieces (floor 9, and
##     one still carried by the Mist Wolf or the Troll Chieftain, its side bosses) and the muster roll's pages (floors 6 to 10:
##     act1/quest610.gd); the Crier's voice (floor 12), the unstruck pages (13 to 15) and the bell clapper (11 to 15: act2/
##     quest1115.gd); the captain's voice (12), the songbird's key (17), its spring (18) and the bird itself (19: act3/quest1620.gd);
##     the crank gear (floor 3: stoker.gd, furnace.gd); the temple door's keys (floor 5: keybearers.gd TempleKey); the Meldstone
##     (floor 5: loot.gd). Not the vault key of floor 2's cell row: it opens that floor's own vault and nothing after (and POWER
##     opens it too).
##   1. ITS NAME over it where it lies, in the quests' green (quest_look.gd), as each has; the two jars of floor 12 theirs since
##      jar_seen.gd ("The Crier's voice", "The captain's voice"), with this switch off too.
##   2. THE QUESTS' GREEN, its light and its shaft (quest_look.gd mark), as each has; the jars' with their names. (The
##      Meldstone keeps the friend's cyan it has always glowed in: the art rulebook's, quest_look.gd's WHY GREEN.)
##   3. A BANNER at the top as it is first seen lying (or drops), the title big as the songbird's is (guide.gd): the quest's name,
##      "Pick up the <piece>."; and on the left, the quest's line says so (guide.gd quest_log), while it lies. Not over the crank
##      gear's and the songbird's own (furnace.gd steps, quest1620.gd SONGBIRD_SIGNS), which say it already.
##   4. THE WAY OUT REFUSES while one lies (or is still carried on the floor by a living foe): the way on, the stairwell, the door,
##      the cave, the cage (ways.gd, stairs.gd) take him nowhere (the waypoint home not: below), a line says why ("The
##      SONGBIRD'S SPRING still lies on this floor."), and its banner is raised again. Its mark on both maps (minimap.gd: the
##      quest piece, in the green). NO TRAP: as he is refused, a piece lying where he cannot walk to comes to him (_reachable);
##      a death or a floor laid again lays it again, as before (each quest drops its piece while it is not his).
##   THE WAYPOINT HOME IS NEVER HELD (WAYHOME_OPEN; his report of 13 Dec 2026: “Waypoint is broken in level 9”). Asked, 13 Dec
##      2026, what floor 9's waypoint should do, his pick: “Let it go home (Recommended)”; as the question was up whether its button
##      should go dim and say it is held whenever a quest piece keeps it from taking him home, typed at 21:32: “Waypoint held to
##      quest or whatever shouldn't ever come up”; and his answer to it, by 21:36: “No you should always be able to go to town”.
##      So, ON at his word
##      (`--wayhomeopen=0` sets it off for a run): the waypoint home is refused by nothing here, on any
##      floor, for any piece, lying or carried: no line, no banner, no refusal (and so no NO TRAP bringing). The ways on (the way on, the
##      stairwell, the door, the cave, the cage) still refuse as in 4 above: they alone keep him from leaving a piece behind for
##      good. Going home leaves nothing behind: what of the floor's pieces he has found comes with him (A FOUND PIECE COMES WITH
##      HIM, PIECES_COME, below); what he has not found, or a foe still carries, is laid again with the floor when he comes back
##      (check_way_open.gd proves it of every piece). Where home's waypoint leads is no quest's business. OFF: the waypoint
##      home refuses as the ways on do, for a piece lying or carried (the game of 13 Dec 2026).
## ON at his yes to its pictures (10 Dec 2026: “Yes, put it in (Recommended)”); `--questguard=0` sets it off for a run (the check: check_quest_guard.gd,
## `--only=questguard`). With it off nothing here is made and every way out is as it was.
extends Node

const Iso := preload("res://scripts/iso.gd")
const Stoker := preload("res://scripts/stoker.gd")
const KB := preload("res://scripts/keybearers.gd")
const QOF := preload("res://scripts/quests_one_floor.gd")

static var QUEST_PIECE_GUARD := true
## (THE WAYPOINT HOME IS NEVER HELD, above: ON at his word of 13 Dec 2026; off, the waypoint home refuses as the ways on do)
static var WAYHOME_OPEN := true
## (A FOUND PIECE COMES WITH HIM, below: ON at his pick of 13 Dec 2026; acts only where WAYHOME_OPEN is on)
static var PIECES_COME := true
## (the quests' own colour for what they say: quest1620.gd MSG_QUEST)
const MSG := Color("#7af8f0")
## (a piece is seen lying from this far, in sight, tiles: guide.gd SIGHT; its banner stays up so long, seconds, the furnace's SHOW)
const SIGHT := 10.0
const SHOW := 6.0

var main  # main.gd
## (this visit's: the pieces whose banner has been raised; those waiting to be; the one up now and how long it has yet)
var _told := {}
var _queue: Array = []
var _now := ""
var _now_p := {}
var _show_t := 0.0
## (the way's "open" line held while a piece lies: its kind (main.gd say_way), or "")
var _way_held := ""
## (the frame the way out was last tried: one try is one refusal, however many frames he stands in it)
var _ask_frame := -10
## (the checks': how many times the way out refused, the last line said, what came to him)
var refused := 0
var last_line := ""
var brought: Array = []
## (A FOUND PIECE COMES WITH HIM: this visit's pieces lying as it began (its first frame), those he has seen lying, and what came to him)
var _entry_ids := {}
var _entry_taken := false
var _seen := {}
var came: Array = []


func on() -> bool:
	return QUEST_PIECE_GUARD and main != null and main.map != null and not main.is_home(main.place) and main.story_here() \
		and main.get("practice") != true and main.hero != null


## A place come into (main.gd _build): nothing told on it yet.
func enter() -> void:
	_told = {}
	_queue = []
	_now = ""
	_now_p = {}
	_show_t = 0.0
	_way_held = ""
	_entry_ids = {}
	_entry_taken = false
	_seen = {}


## The way's "open" line, asked to be said (main.gd say_way): held (true) while a quest piece lies here; said once none does.
func hold_way(kind: String) -> bool:
	if pieces().is_empty():
		return false
	_way_held = kind
	return true


# --- what lies ---

## THE QUEST PIECES ON THIS FLOOR NOW, lying or still carried: [{id, name (as in "Pick up the <name>."), title (its quest's, as on the
## left), at (where, tiles), take (how near he must come, tiles), carrier (the foe's name, or ""), lying (come to rest), bring (makes
## it come to him), own_banner, own_log, own_mark}]. With the switch off, none.
func pieces() -> Array:
	var out: Array = []
	if not on():
		return out
	var h = main.hero
	var q6 = main.get("quest610")
	if q6 != null:
		for t in q6._things:
			if (t["what"] == "piece" or t["what"] == "roll") and is_instance_valid(t["node"]):
				var piece: bool = t["what"] == "piece"
				out.append(_p("q6:%s:%d" % [t["what"], t["node"].get_instance_id()], "ward-stone piece" if piece else ("muster roll" if QOF.on() else "muster roll page"),
					"THE WARD-STONE" if piece else "THE MUSTER ROLL", t["at"], q6.PULL, _bring_thing.bind(t), float(t["age"]) >= 0.0))
		# (floor 9: a piece still carried by a foe alive on the floor: the Mist Wolf, the Troll Chieftain, a lair's guardian)
		if main._monsters != null and int(main.map.depth) == 9:
			# (in the order they have among the floor's monsters, as before)
			var by := {}
			for m in q6.bearers:
				if is_instance_valid(m):
					var k: int = main._monsters.list.find(m)
					if k >= 0:
						by[k] = m
			var ks := by.keys()
			ks.sort()
			for k in ks:
				var m = by[k]
				if is_instance_valid(m) and not m.dead and m.has_meta("piece") and q6.wants_piece(int(m.get_meta("piece"))):
					var who := "a foe"
					for b in q6.Q["pieces"]:
						if str(b["kind"]) == str(m.kind):
							who = str(b["name"])
					var c := _p("q6:carried:%d" % int(m.get_meta("piece")), "ward-stone piece", "THE WARD-STONE", m.world, 0.0, Callable(), true)
					c["carrier"] = who
					out.append(c)
	var q11 = main.get("quest1115")
	if q11 != null:
		for t in q11._things:
			if is_instance_valid(t["node"]):
				var cl: bool = t["what"] == "clapper"
				out.append(_p("q11:%s:%d" % [t["what"], int(t["n"])], "bell clapper" if cl else ("city seal" if QOF.on() else "unstruck page"), "THE CLAPPER" if cl else ("THE CITY SEALS" if QOF.on() else "THE UNSTRUCK PAGES"),
					t["at"], q11.PULL, _bring_thing.bind(t), true))
		if q11._jar != null:
			var j: Dictionary = q11._jar
			out.append(_p("q11:jar", "Crier's voice", "THE CRIER'S VOICE", Vector2(float(j["x"]), float(j["y"])), float(q11.Q["pages"]["jarReach"]),
				_bring_jar.bind(q11), true))
	var q16 = main.get("quest1620")
	if q16 != null:
		for t in q16._things:
			if is_instance_valid(t["node"]):
				out.append(_p("q16:" + str(t["what"]), "songbird's " + str(t["what"]), "THE SONGBIRD", t["at"], q16.PULL, _bring_thing.bind(t), true))
		var bird = q16.bird_spot()
		if bird != null:
			var b := _p("q16:bird", "songbird", "THE SONGBIRD", bird, float(q16.Q["song"]["reach"]), _bring_bird.bind(q16), true)
			b["own_banner"] = q16.songbird_signs()
			b["own_mark"] = q16.songbird_signs()
			out.append(b)
		if q16._jar != null:
			var j: Dictionary = q16._jar
			out.append(_p("q16:jar", "captain's voice", "THE KNIGHT-CAPTAIN", Vector2(float(j["x"]), float(j["y"])), float(q16.Q["song"]["reach"]),
				_bring_jar.bind(q16), true))
	if main._monsters != null:
		var M = main._monsters
		# (floor 3: the Stoker's crank gear; it says itself, step by step, where furnace.gd's steps are on)
		if M.perils != null:
			for g in M.perils.get_children():
				if g is Stoker.Gear and not g.is_queued_for_deletion():
					var gp := _p("gear", "crank gear", "THE FURNACE", g.at, float(Stoker.TUNE["take"]), _bring_node.bind(g), float(g.t) >= Stoker.DIES_LONG)
					gp["ready"] = func(): g.t = maxf(float(g.t), Stoker.GEAR_STILL)
					gp["own_banner"] = main.furnace_steps_on()
					gp["own_log"] = main.furnace_steps_on()
					out.append(gp)
		# (floor 5: the temple door's keys, where their bearers fell; not floor 2's vault key)
		if M.stands != null:
			# (asked of the keys alone: a floor has up to twenty thousand things standing on it, and this is asked four times a frame)
			for k in main.get_tree().get_nodes_in_group(KB.TempleKey.GROUP):
				if k is KB.TempleKey and k.get_parent() == M.stands and k.what == "key" and not k.is_queued_for_deletion():
					var kp := _p("key:%d" % k.get_instance_id(), "temple key", "THE TEMPLE DOOR", k.at, float(KB.KEY_DROP["take"]), _bring_key.bind(k),
						float(k.t) >= float(KB.KEY_DROP["fall"]))
					kp["ready"] = func(): k.t = maxf(float(k.t), float(KB.KEY_DROP["fall"]) + float(KB.KEY_DROP["rest"]))
					out.append(kp)
	# (the Meldstone, risen where a boss went down: loot.gd _first_stone)
	if main.loot != null:
		for d in main.loot._drops:
			if d["kind"] == "stone":
				var sp := _p("stone", "Meldstone", "THE MELDSTONE", d["at"], main.loot.PULL, _bring_drop.bind(d), float(d["age"]) >= main.loot.STONE_STANDS)
				# (THE PORTAL RUN: it has a line of its own: guide.gd stone_step)
				sp["own_banner"] = main.PortalRun.on()
				sp["ready"] = func(): d["age"] = maxf(float(d["age"]), float(main.loot.STONE_STANDS))
				out.append(sp)
	return out


func _p(id: String, name: String, title: String, at: Vector2, take: float, bring: Callable, lying: bool) -> Dictionary:
	return {"id": id, "name": name, "title": title, "at": at, "take": take, "carrier": "", "lying": lying, "bring": bring,
		"own_banner": false, "own_log": false, "own_mark": false, "ready": Callable()}


# --- NO TRAP: what lies where he cannot walk to comes to him ---

func _bring_thing(t: Dictionary) -> void:
	t["at"] = main.hero.world
	t["age"] = maxf(float(t["age"]), 1.0)
	if is_instance_valid(t["node"]):
		if t["node"].get("at") != null:
			t["node"].at = t["at"]
		t["node"].position = Iso.to_screen(t["at"].x, t["at"].y)


func _bring_jar(q) -> void:
	# (its look's picture stays where it stood and goes as it is taken: the jar's place in the look is its tile, not where it is)
	var j: Dictionary = q._jar.duplicate()
	j["x"] = main.hero.world.x
	j["y"] = main.hero.world.y
	q._jar = j
	if q._jar_name != null and is_instance_valid(q._jar_name):
		q._jar_name.position = Iso.to_screen(j["x"], j["y"])


func _bring_bird(q) -> void:
	q._bird_at = main.hero.world


func _bring_node(g) -> void:
	if is_instance_valid(g):
		g.at = main.hero.world
		g.position = Iso.to_screen(g.at.x, g.at.y)


func _bring_key(k) -> void:
	if is_instance_valid(k):
		k.at = main.hero.world
		k.from = main.hero.world


func _bring_drop(d: Dictionary) -> void:
	d["at"] = main.hero.world


## Whether he can walk to within `r` tiles of `at` from where he stands (the walk grid, four ways).
func _reachable(at: Vector2, r: float) -> bool:
	var map = main.map
	var h: Vector2 = main.hero.world
	if at.distance_to(h) <= r:
		return true
	var w: int = map.w
	var sx := floori(h.x)
	var sy := floori(h.y)
	if sx < 0 or sy < 0 or sx >= w or sy >= map.h:
		return false
	var seen := PackedByteArray()
	seen.resize(w * map.h)
	var q := PackedInt32Array([sy * w + sx])
	seen[sy * w + sx] = 1
	var i := 0
	while i < q.size():
		var c: int = q[i]
		i += 1
		var x: int = c % w
		var y: int = c / w
		if Vector2(x + 0.5, y + 0.5).distance_to(at) <= r + 0.75:
			return true
		for d in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
			var nx: int = x + d.x
			var ny: int = y + d.y
			if nx < 0 or ny < 0 or nx >= w or ny >= map.h:
				continue
			var j: int = ny * w + nx
			if seen[j] == 0 and map.walkable(nx, ny):
				seen[j] = 1
				q.append(j)
	return false


# --- the way out (ways.gd, stairs.gd, waypoint.gd) ---

## Leaving this floor tried: refused (true) while a quest piece lies on it or is carried by a foe alive on it: the line that says
## why, its banner raised again; and what lies where he cannot walk to comes to him. False: he may go.
## `home`: asked by the waypoint home (waypoint.gd); with WAYHOME_OPEN on, never refused, and nothing said or done (THE WAYPOINT
## HOME IS NEVER HELD, above).
func refuse(home := false) -> bool:
	if home and WAYHOME_OPEN:
		return false
	if not on():
		return false
	var ps := pieces()
	if ps.is_empty():
		return false
	var fr := Engine.get_process_frames()
	var fresh := fr - _ask_frame > 2
	_ask_frame = fr
	if not fresh:
		return true
	refused += 1
	# (what lies before what is carried: the line names the first)
	var first: Dictionary = ps[0]
	for p in ps:
		if p["carrier"] == "":
			first = p
			break
	if first["carrier"] != "":
		last_line = "%s still carries a %s." % [_cap(str(first["carrier"])), str(first["name"]).to_upper()]
	else:
		last_line = "The %s still lies on this floor." % str(first["name"]).to_upper()
	main.loot.say(last_line, MSG)
	if main.sfx != null:
		main.sfx.play("power", linear_to_db(0.35))
	_raise(first)
	for p in ps:
		if p["carrier"] == "" and p["bring"].is_valid() and not _reachable(p["at"], float(p["take"])):
			p["bring"].call()
			brought.append(p["id"])
			main.loot.say("The %s comes to you." % str(p["name"]).to_upper(), MSG)
	return true


# --- A FOUND PIECE COMES WITH HIM (PIECES_COME, where WAYHOME_OPEN is on) ---
## ON at his pick. Asked by pop-up, 13 Dec 2026, at 23:54 Eastern, whether a quest piece he has already found should come with him
## when he takes the waypoint to town, his pick: “Yes, it comes with me (Recommended)”. `--piecescome=0` sets it off for a run.
## His words of 10 Dec 2026: “Make sure they don’t miss the quest item.  It needs a label, the correct color, a quest banner.  Don’t
## let them leave the level without getting the quest piece”: he leaves, and the piece leaves with him.
##   AT THE WAYPOINT HOME (waypoint.gd warp, come_with_him): every quest piece LYING on the floor that he has FOUND comes to him and
##     is his before he goes. FOUND: it was not lying as the visit began (it came into the world by his own doing: its foe felled,
##     its stronghold or the Bells won), or he has seen it lying (within SIGHT, in his sight: as its banner is raised, or would be
##     had it its own sign). One lying from the floor's start that he has not seen stays; one still carried by a living foe (floor
##     9) stays with its foe: the floor is laid again when he comes back, and its ways on hold as before.
##   ON FLOORS 10 AND 15, ITS BOSS DEAD (ways.gd: the next floor is his; from the camp no way leads to 10, and home's waypoint leads
##     past 15): every piece lying comes to him at once, found or not, and any that comes into the world after it.
##   Each comes as NO TRAP brings one (its `bring`), made ready to be taken at once (`ready`: the gear's, the keys', the Meldstone's
##     time to come to rest), and is taken by its own quest as he stands on it: nothing said but what taking it says already.

## Whether he has found this piece (above).
func found(p: Dictionary) -> bool:
	return not _entry_ids.has(p["id"]) or _seen.has(p["id"])


## Floors 10 and 15, their boss dead (ways.gd _boss_dead), the switches on.
func _after_last_boss() -> bool:
	if not (WAYHOME_OPEN and PIECES_COME) or not on() or main.map == null:
		return false
	# (ONE FLOOR IS ONE RUN: no floor is come back to once its boss is beaten: on every floor, he dead, what lies comes to him)
	if main.OneFloor.here(main):
		return main.home_way != null and is_instance_valid(main.home_way) and main.home_way.won
	var d := int(main.map.depth)
	var w = main.get("ways")
	return (d == 10 or d == 15 or QOF.on()) and w != null and is_instance_valid(w) and bool(w.get("_boss_dead"))


func _come(p: Dictionary) -> void:
	if p["ready"].is_valid():
		p["ready"].call()
	if p["bring"].is_valid():
		p["bring"].call()
	if not came.has(p["id"]):
		came.append(p["id"])


## At the waypoint home (waypoint.gd warp, its column of light flaring): what of the floor's pieces lying he has found comes to him
## and is taken before he goes (a second at most).
func come_with_him() -> void:
	if not (WAYHOME_OPEN and PIECES_COME) or not on():
		return
	var ids: Array = []
	for p in pieces():
		if p["carrier"] == "" and found(p):
			ids.append(p["id"])
	if ids.is_empty():
		return
	var t := 0.0
	while t < 1.0:
		var left := false
		for p in pieces():
			if ids.has(p["id"]):
				left = true
				_come(p)
		if not left:
			return
		await main.get_tree().process_frame
		t += main.get_process_delta_time()


static func _cap(s: String) -> String:
	return s.substr(0, 1).to_upper() + s.substr(1)


# --- the banner at the top (guide.gd) and the quest's line on the left (guide.gd quest_log) ---

func _raise(p: Dictionary) -> void:
	_told[p["id"]] = true
	_queue.erase(p["id"])
	_now = p["id"]
	_now_p = p
	_show_t = SHOW


## Each frame: a piece first seen lying (within SIGHT, in his sight) has its banner raised (one after another).
func _process(_dt: float) -> void:
	if _way_held != "" and (not on() or pieces().is_empty()):
		var k := _way_held
		_way_held = ""
		if main.map != null and not main.is_home(main.place):
			main.say_way(k, true, true)
	if not on():
		return
	var h = main.hero
	# (A FOUND PIECE COMES WITH HIM: what lay as the visit began; what he has seen lying, its own sign or not)
	if not _entry_taken:
		_entry_taken = true
		for p in pieces():
			if p["carrier"] == "":
				_entry_ids[p["id"]] = true
	# (asked for once: nothing here changes them till those that come to him, below)
	var ps := pieces()
	for p in ps:
		if p["carrier"] == "" and not _seen.has(p["id"]):
			var at0: Vector2 = p["at"]
			var near0: Vector2 = at0 + (h.world - at0).normalized() * minf(0.8, at0.distance_to(h.world))
			if h.world.distance_to(at0) <= SIGHT and main.sees(h.world, near0):
				_seen[p["id"]] = true
	# (FLOORS 10 AND 15, THEIR BOSS DEAD: every piece lying comes to him at once, found or not, and any that comes after)
	if _after_last_boss():
		# (ONE FLOOR IS ONE RUN: and what a living foe still carries, floor 9's: he lets it fall, for the floor is not come back to and
		# the waypoint home is never held)
		if main.OneFloor.here(main) and main.quest610 != null and main._monsters != null:
			for m in main._monsters.list:
				if is_instance_valid(m) and not m.dead and m.has_meta("piece"):
					var k := int(m.get_meta("piece"))
					m.remove_meta("piece")
					main.quest610._drop_piece(k, m.world)
		var takes: bool = main.home_way != null and is_instance_valid(main.home_way) and main.home_way.state == "taking"
		if takes and main.quest610 != null:
			# (and the runedust that lies there)
			for t in main.quest610._things:
				if t["what"] == "dust":
					_bring_thing(t)
		for p in pieces():
			# (THE MELDSTONE rises where the boss fell, for him to see and take: loot.gd; it too comes only as he is taken home)
			if p["id"] == "stone" and not takes:
				continue
			# (QUESTS_ONE_FLOOR: the songbird lies before the throne for him to see and take; it comes only as he is taken home)
			if p["carrier"] == "" and not (QOF.on() and p["id"] == "q16:bird" and main.home_way != null and is_instance_valid(main.home_way) and main.home_way.state != "taking"):
				_come(p)
		ps = pieces()
	for p in ps:
		if p["carrier"] != "" or not p["lying"] or p["own_banner"] or _told.has(p["id"]) or _queue.has(p["id"]):
			continue
		var at: Vector2 = p["at"]
		var near: Vector2 = at + (h.world - at).normalized() * minf(0.8, at.distance_to(h.world))
		if h.world.distance_to(at) <= SIGHT and main.sees(h.world, near):
			_told[p["id"]] = true
			_queue.append(p["id"])


## The line at the top: {caption, text, sub}, or {} (guide.gd banner). `seen`: it is on the screen, and its time runs.
func banner(seen: bool, dt: float) -> Dictionary:
	if not on():
		return {}
	var ps := pieces()
	var here := {}
	for p in ps:
		here[p["id"]] = p
	# (picked up: its banner down; the next waiting up)
	if _now != "" and (not here.has(_now) or _show_t <= 0.0):
		_now = ""
	# (a piece come to lie goes up over the word that a foe still carries one)
	if _now != "" and here[_now]["carrier"] != "" and not _queue.is_empty():
		_now = ""
	while _now == "" and not _queue.is_empty():
		var id: String = _queue.pop_front()
		if here.has(id):
			_now = id
			_now_p = here[id]
			_show_t = SHOW
	if _now == "":
		return {}
	# (it waits behind the floor's name across the screen, as every line at the top does)
	if main._hud != null and not main._hud.floor_card.is_empty():
		return {}
	if seen:
		_show_t -= dt
	var p: Dictionary = here.get(_now, _now_p)
	if p["carrier"] != "":
		return {"caption": "", "text": p["title"], "sub": "Defeat %s and take the ward-stone piece." % str(p["carrier"])}
	return {"caption": "", "text": p["title"], "sub": "Pick up the %s." % str(p["name"])}


## The quest's lines on the left with what lies here said: the line of its quest says to pick it up (one line a quest), or one is
## added for it.
func log_lines(lines: Array) -> Array:
	if not on():
		return lines
	var out: Array = lines.duplicate()
	var done := {}
	for p in pieces():
		if p["carrier"] != "" or p["own_log"] or done.has(p["title"]):
			continue
		# (THE QUESTS, ONE FLOOR EACH: till he has seen it, the quest's own line, which says what to look for and how many)
		if QOF.on() and not found(p) and out.any(func(l): return str(l[0]) == str(p["title"])):
			continue
		done[p["title"]] = true
		var line := [p["title"], "Pick up the %s." % str(p["name"])]
		var put := false
		for i in out.size():
			if str(out[i][0]) == str(p["title"]):
				out[i] = line
				put = true
				break
		if not put:
			out.append(line)
	return out
