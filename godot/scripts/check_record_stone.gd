## THE RECORD STONE (record_page.gd, main.gd `deepest`): `--only=recordstone --portalrun=1 --run=1 --daily=1 --touch=1 --phone=1278x589 --safe=89,0,89,32 --shots=<dir> --part=count,page`
##   count  a new player has nothing; a level's boss killed on the ground: the best kept, one line, once; the same level again, a lower one: nothing; level 21; a level in FIGHT A
##          BOSS, of a test hero, in practice, the daily level: nothing; written and read as the save is
##   page   by touches: the stone used; the twelve in their order, none, one and all beaten; the tabs; the daily level not played, half played, beaten, beaten after rising, not
##          beaten; its button; CLOSE; no letters on others, over an edge or shortened
##   shots  the pictures; bake: the heads' strip (assets/menus/heads.png, .json) made anew
##   world  the pictures of MINE, FRIENDS and WORLD (records/world_list.gd), the other players made up; and of what is said when there is no list
##   old    writes a save as it was before the stone's records, five heroes in it (then the game started for real on it: `--only=recordstone_live`)
## `--only=recordstone_live --part=first`, then `--part=back` on the same files: filled from the heroes there; a boss beaten; closed and opened; the hero dead, the best still there.
## Last line: "RECORDSTONE DONE: N checks, WRONG: [...]".
extends RefCounted

const S := preload("res://scripts/slate.gd")
const PR := preload("res://scripts/portal_run.gd")
const Save := preload("res://scripts/save.gd")
const Page := preload("res://scripts/record_page.gd")
## THE HEADS (assets/menus/heads.png): each hero as the card shows that hero standing, head and shoulders, cut out round `FACE` (from the feet, in the
## figure's own game pixels), 60 by 56 dots; the two great ones, the Necromancer and the Demon, half as large. `--part=bake` makes them anew.
const FACE := {"warrior": [1.2, -25], "cannoneer": [1.2, -26], "brawler": [1.2, -23.5], "gladiator": [-1.5, -25.5], "ranger": [0, -25.5], "assassin": [1, -23],
	"tinkerer": [-0.7, -24], "spellslinger": [0, -26], "mage": [1.2, -26.5], "necromancer": [0, -31], "demon": [12, -28], "cleric": [0.7, -24]}
const TILE := Vector2i(60, 56)

var M
var h
var L
var dir := ""
var n := 0
var bad: Array = []


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("RECORDSTONE %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _frames(k: int) -> void:
	for i in k:
		await M.get_tree().process_frame


func _until(what: Callable, most := 400) -> bool:
	for i in most:
		if what.call():
			return true
		await _frames(1)
	return what.call()


## (nothing is drawn but for the pictures and the letters' reading; it needs --fixed-fps)
func _snap(name_: String) -> void:
	if DisplayServer.get_name() == "headless":
		return
	RenderingServer.render_loop_enabled = true
	await _frames(4)
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, name_])
	RenderingServer.render_loop_enabled = false


func _tap(at: Vector2) -> void:
	for down in [true, false]:
		var e := InputEventScreenTouch.new()
		e.index = 0
		e.position = M.get_viewport().get_final_transform() * at
		e.pressed = down
		Input.parse_input_event(e)
		await _frames(3)


func _page():
	var l = M.get_node_or_null("DailyPanel")
	return l.get_child(0) if l != null and not l.is_queued_for_deletion() else null


## A finger on the page's button `what`; false: there is none.
func _press(what: String) -> bool:
	var p = _page()
	for q in p._hits:
		if q[1] == what:
			await _tap((q[0] as Rect2).get_center() * 2.0 + p.global_position)
			await _frames(4)
			return true
	return false


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	L = M.loot
	dir = d
	for part in M._arg("part").split(","):
		if part != "bake":
			RenderingServer.render_loop_enabled = false
		match part:
			"count": await _count()
			"page": await _pages()
			"shots": await _shots()
			"world": await _world()
			"old": _old()
			"first": await _first()
			"back": await _back()
			"bake": await bake(d)
	print("RECORDSTONE DONE: %d checks, WRONG: %s" % [n, str(bad)])


## Hero `c`, about to go to level `lv` of the portal run, its card `card`.
func _hero(c: String, lv: int, card: String) -> void:
	M.set_class(c, true)
	Save.restore_run(M, {"cls": c, "level": 8, "way": mini(lv, 20), "cleared": mini(lv - 1, 20), "depth": mini(lv, 20), "endless": maxi(0, lv - 20), "oneLife": true, "ring": true, "asked": true})
	h = M.hero
	h.unhurt = true
	M.one_told = true
	M.portal = {"level": lv, "card": card, "deck": ["ward", "quarry"], "last": "yard", "talk": {"met": true, "trip": true, "wheel": true, "big": lv, "life": true}}
	h.walked = 1000.0
	L.points = 0
	L.derive()


func _go(place: String, deep := false) -> void:
	M._build(place, "start")
	M.in_endless = deep
	M._arrived()
	await _frames(20)


## The level's boss killed where he stands; the lines said since, that tell of a best.
func _kill() -> Array:
	L.msgs.clear()
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and m.boss and not m.dead:
			h.world = M._free_near(m.world + Vector2(4.0, 0.0))
			# (through whatever his phases hold off)
			for i in 80:
				if m.dead:
					break
				await _frames(5)
				m.waits = false
				m.hurt(1e12)
	var told: Array = []
	for i in 150:
		await _frames(1)
		for q in L.msgs:
			if str(q["text"]).contains("BEST") and not told.has(q):
				told.append(q)
	return told.map(func(q): return q["text"])


func _count() -> void:
	_line(M.deepest.is_empty() and M.deepest_new.is_empty(), "a new player: no best with any hero")
	_hero("ranger", 7, "ledge")
	await _go("floor7")
	_line(M.deepest.is_empty(), "on level 7, its boss alive: nothing yet")
	var t: Array = await _kill()
	_line(M.deepest == {"ranger": 7} and t == ["NEW BEST: FLOOR 7 WITH THE RANGER"], "its boss killed: %s, said %s" % [M.deepest, t])
	L.msgs.clear()
	M.floor_won()
	_line(L.msgs.filter(func(q): return str(q["text"]).contains("BEST")).is_empty(), "going home through the portal: not said again")
	# (the same place once more, as a lower level, by another Ranger)
	_hero("ranger", 2, "ledge")
	await _go("floor7")
	t = await _kill()
	_line(M.deepest == {"ranger": 7} and t.is_empty(), "another Ranger, level 2: %s, said %s" % [M.deepest, t])
	_hero("spellslinger", 21, "ledge")
	await _go("floor7", true)
	t = await _kill()
	_line(M.deepest.get("spellslinger", 0) == 21 and t == ["NEW BEST: FLOOR 21 WITH THE SPELLSLINGER"], "level 21: %s, said %s" % [M.deepest, t])
	_hero("spellslinger", 22, "ledge")
	M.in_endless = true
	M.place = "floor7"
	M.floor_won()
	_line(M.deepest.get("spellslinger", 0) == 22, "level 22: %s" % M.deepest)
	# what never counts
	for q in ["test hero", "practice", "daily level", "FIGHT A BOSS", "in town"]:
		_hero("mage", 9, "ledge")
		M.in_endless = false
		M.place = "floor7"
		match q:
			"test hero": M.trial = 9
			"practice": M.practice = true
			"daily level": M.daily = RefCounted.new()
			"FIGHT A BOSS": M.boss_fight = RefCounted.new()
			"in town": M.place = "town"
		M.deepest_beaten()
		M.trial = 0
		M.practice = false
		M.daily = null
		M.boss_fight = null
		_line(not M.deepest.has("mage"), "%s: does not count" % q)
	# the save's own way there and back
	var was := [M.deepest.duplicate(), M.deepest_new.duplicate(), M.delve_best_by.duplicate(true)]
	var meta: Dictionary = JSON.parse_string(JSON.stringify(Save.meta_of(M)))
	M.deepest = {}
	M.deepest_new = {}
	Save.restore_meta(M, meta)
	_line(M.deepest == was[0] and M.deepest_new == was[1] and M.delve_best_by == was[2], "written and read: %s, new %s" % [M.deepest, M.deepest_new.keys()])
	for q in [[{"cleared": 0, "portal": {"level": 1}}, 0], [{"cleared": 6, "portal": {"level": 7}}, 6], [{"cleared": 7, "portal": {"level": 7}}, 7], [{"cleared": 12}, 12], [{"cleared": 20, "endless": 1, "portal": {"level": 21}}, 20],
			[{"cleared": 24, "endless": 5, "portal": {"level": 25}}, 24], [{}, 0]]:
		_line(Save.deepest_of(q[0]) == q[1], "a saved hero %s has beaten level %d" % [JSON.stringify(q[0]), Save.deepest_of(q[0])])


# --- the page ---

const SPREAD := {"warrior": 12, "ranger": 23, "mage": 9, "brawler": 7, "tinkerer": 5, "demon": 14, "assassin": 7, "gladiator": 3, "spellslinger": 1}
var said: Array = []


func _heard(kind: String, ci: CanvasItem, r: Rect2, s: String, _size: int, _al: String, _c: Color, _shift: Vector2) -> void:
	if ci == _page() and not said.has([kind, r, s]):
		said.append([kind, r, s])


## What the page writes now, read as it is drawn: every line whole on the page, none on another.
func _read(what: String) -> Array:
	if DisplayServer.get_name() == "headless":
		return []
	var p = _page()
	RenderingServer.render_loop_enabled = true
	await _frames(2)
	said = []
	S.ear = _heard
	p.queue_redraw()
	await RenderingServer.frame_post_draw
	await _frames(1)
	S.ear = Callable()
	RenderingServer.render_loop_enabled = false
	if what == "":
		return []
	var wrong: Array = []
	var ts: Array = said.filter(func(q): return q[0] == "text")
	var boxes: Array = said.filter(func(q): return q[0] == "panel")
	for i in ts.size():
		var r: Rect2 = ts[i][1]
		if r.position.x < 0.0 or r.position.y < 4.0 or r.end.x > p.size.x or r.end.y > p.size.y:
			wrong.append("%s over the page's edge" % ts[i][2])
		for b in boxes:
			if (b[1] as Rect2).intersects(r) and not (b[1] as Rect2).grow(-4.0).encloses(r):
				wrong.append("%s over its plate's edge" % ts[i][2])
		for j in i:
			if ts[j][1] != r and r.intersects(ts[j][1]):
				wrong.append("%s on %s" % [ts[i][2], ts[j][2]])
	var words: Array = ts.map(func(q): return q[2])
	_line(not ts.is_empty() and wrong.is_empty(), "%s: %d lines, %s" % [what, ts.size(), "all whole" if wrong.is_empty() else str(wrong)])
	return words


func _day(state: String) -> void:
	var D = M.Daily
	var b: Dictionary = D.book()
	b.erase("run")
	b["days"] = {}
	var t: int = D.today()
	for q in [[9, 512, true], [8, 640, true], [6, 2391, false], [5, 498, true], [3, 455, true], [2, 731, true], [1, 602, true]]:
		b["days"][str(t - q[0])] = {"home": true, "ms": q[1] * 1000 + 300, "clean": q[2]}
	b["days"][str(t - 7)] = {"home": false, "ms": 200000, "at": "at the Unfinished"}
	match state:
		"beaten": b["days"][str(t)] = {"home": true, "ms": 451300, "clean": true}
		"risen": b["days"][str(t)] = {"home": true, "ms": 5851300, "clean": false}
		"fell": b["days"][str(t)] = {"home": false, "ms": 242000, "at": "at the Unfinished"}
		"late": b["days"][str(t)] = {"home": false, "late": true}
		"first": b["days"] = {}
		"half": b["run"] = {"n": t, "clock": 100.0, "front": D.entry(t)["front"], "behind": D.entry(t)["behind"], "words": {}}


func _town(c := "ranger") -> void:
	_hero(c, 8, "ward")
	M.Daily.book()["open"] = true
	M.Daily.book()["days"] = {}
	await _go("town")
	await _frames(30)


func _pages() -> void:
	await _town()
	var at = null
	for s in M.town.data["stations"]:
		if s["kind"] == "daystone":
			at = s
	_line(at != null, "the stone stands in town")
	h.world = M._free_near(Vector2(at["x"], at["y"]))
	h._place()
	await _until(func(): return M.prompt()[1] == "daystone", 60)
	_line(M.prompt() == ["E: Record Stone", "daystone"] and M.town.STATION_NAME["daystone"] == "RECORD STONE", "before it: %s" % str(M.prompt()))
	M.deepest = {}
	M.deepest_new = {}
	M.town._do("daystone")
	await _frames(4)
	var p = _page()
	_line(p != null and p.tab == "heroes" and M.get_tree().paused, "used: the page, on MY HEROES, the game held")
	_line(p.heroes().size() == 12 and p.heroes().all(func(e): return e["n"] == 0), "nothing beaten: twelve heroes: %s" % ", ".join(p.heroes().map(func(e): return e["name"])))
	var w: Array = await _read("MY HEROES, nothing beaten")
	_line(w.is_empty() or w.count("-") == 12 and not w.has("FLOOR"), "twelve dashes")
	M.deepest = SPREAD.duplicate()
	var got: Array = p.heroes()
	_line(got.map(func(e): return e["n"]) == [23, 14, 12, 9, 7, 7, 5, 3, 1, 0, 0, 0], "deepest first, those with nothing last: %s" % str(got.map(func(e): return "%s %d" % [e["name"], e["n"]])))
	# (all twelve beaten, every one marked: the most there can ever be to write)
	for c in p._heads["at"]:
		M.deepest[c] = 188
		p._new[c] = true
	w = await _read("MY HEROES, all twelve at level 188, each a new best")
	await _snap("page_full")
	_line(w.is_empty() or w.count("188") == 12 and w.count("NEW BEST") == 12, "all twelve and their marks written")
	M.deepest = SPREAD.duplicate()
	await _press("close")
	_line(_page() == null and not M.get_tree().paused and M._hud.visible, "CLOSE: the town goes on")
	# (a new best is marked the once)
	M.deepest_new = {"ranger": true}
	M.town._do("daystone")
	await _frames(4)
	w = await _read("MY HEROES, a new best")
	_line(w.is_empty() or w.count("NEW BEST") == 1, "NEW BEST beside the Ranger")
	await _press("close")
	M.town._do("daystone")
	await _frames(4)
	w = await _read("MY HEROES, looked at again")
	_line(M.deepest_new.is_empty() and w.count("NEW BEST") == 0, "looked at again: no mark")
	# the daily level
	for q in [["first", "NOT PLAYED YET", "PLAY TODAY'S FLOOR"], ["open", "NOT PLAYED YET", "PLAY TODAY'S FLOOR"], ["half", "NOT FINISHED YET", "CARRY ON WITH TODAY'S FLOOR"], ["beaten", "7 MIN 31 S", ""], ["risen", "1 H 37 MIN 31 S", ""], ["fell", "FLOOR NOT BEATEN", ""],
			["late", "FLOOR NOT BEATEN", ""]]:
		_day(q[0])
		if _page() == null:
			M.town._do("daystone")
			await _frames(4)
		p = _page()
		_line(await _press("daily") and await _until(func(): return p.tab == "daily", 30), "%s: the tab by touch" % q[0])
		await _read("")
		w = await _read("DAILY FLOOR, %s" % q[0])
		await _snap("page_daily_" + q[0])
		var button: bool = p._hits.any(func(x): return x[1] == "play")
		_line(button == (q[2] != "") and (w.is_empty() or w.has(q[1]) and (q[2] == "" or w.has(q[2])) and (" ".join(w).contains("NEXT DAILY FLOOR IN") == (q[2] == ""))), "%s: \"%s\", %s" % [q[0], q[1], "the button " + q[2] if button else "no button, when the next one comes"])
	# (the longest names and every hero of the list)
	_day("open")
	var D = M.Daily
	var most := ""
	for i in D.list().size():
		D.now_add = i * D.DAY
		var e: Dictionary = D.entry(D.today())
		if str(e["name"]).length() + str(e["cls"]).length() > most.length():
			most = str(e["name"]) + str(e["cls"])
			_day("open")
			await _read("DAILY FLOOR: %s, %s" % [e["name"], e["cls"]])
	D.now_add = 0.0
	# (every hero as the day's: clear of the button and of the lines over it, the same place on a day done)
	for c in Page.FEET:
		var stood := []
		for q in ["open", "beaten"]:
			_day(q)
			D.entry(D.today())["cls"] = c
			_page()._t = 0.0
			await _read("")
			var hs: Array = said.filter(func(x): return x[0] == "hero").map(func(x): return x[1])
			stood.append(hs[0] if not hs.is_empty() else Rect2())
			var over: float = said.filter(func(x): return x[0] == "text" and str(x[2]).contains("HERO LEVEL")).reduce(func(a, x): return maxf(a, (x[1] as Rect2).end.y), 0.0)
			var under: float = said.filter(func(x): return x[0] == "slab").reduce(func(a, x): return maxf(a, (x[1] as Rect2).position.y), 0.0) if q == "open" else INF
			if q == "open" and not hs.is_empty():
				_line(stood[0].position.y >= over and stood[0].end.y + 16.0 <= under, "%s: %d dots under the lines, %d over the button, %d high" % [c, stood[0].position.y - over, under - stood[0].end.y, stood[0].size.y])
				await _snap("page_hero_" + c)
		_line(stood[0].position.y == stood[1].position.y or absf(stood[0].end.y - stood[1].end.y) < 1.0, "%s: the same place on a day done" % c)
	D._list = null
	_day("open")
	await _frames(4)
	await _read("")
	await _press("play")
	await _until(func(): return _page() != null and _page().get("state") == "open", 30)
	p = _page()
	_line(p != null and p.get("state") == "open" and p.n == D.today() and M.get_tree().paused, "PLAY TODAY'S FLOOR by touch: the day's own panel, the hero's words, one try")
	p.close()
	await _frames(4)
	_line(_page() == null and not M.get_tree().paused, "closed: the town goes on")
	# (Android's back button)
	M.town._do("daystone")
	await _frames(4)
	preload("res://scripts/back_button.gd").pressed(M)
	await _frames(4)
	_line(_page() == null and not M.get_tree().paused, "the phone's back button closes the page")


func _shots() -> void:
	await _town()
	M._speech.talk_line = {}
	for s in M.town.data["stations"]:
		if s["kind"] == "daystone":
			h.world = M._free_near(Vector2(s["x"], s["y"]) + Vector2(1.2, 1.6))
			h._place()
	L.msgs.clear()
	await _frames(90)
	await _snap("town")
	M.deepest = SPREAD.duplicate()
	M.deepest_new = {"ranger": true}
	M.town._do("daystone")
	await _snap("heroes")
	_page().do("daily")
	_day("open")
	await _snap("daily_open")
	_day("beaten")
	await _snap("daily_done")


# --- the world's list and friends: other players made up ---

const Words := preload("res://scripts/words.gd")
const WorldList := preload("res://scripts/records/world_list.gd")
## [name, hero, floor, the day's time in seconds, [[attack, in front, behind], three]]
const FRIENDS := [
	["Harrow", "ranger", 31, 388, [["Shot", ["precise", "poison"], ["swift", "vast"]], ["Volley", ["fire"], ["vast", "lightning"]], ["Trap", ["frost"], ["stilling"]]]],
	["Quillon", "cannoneer", 26, 0, [["Cannonball", ["fire", "heavy"], ["volatile"]], ["Barrel", ["power"], ["vast", "bleeding"]], ["Broadside", ["twin"], ["surging"]]]],
	["YOU", "ranger", 23, 451, [["Shot", ["poison", "swift"], ["leech"]], ["Volley", ["lightning"], ["twin"]], ["Trap", ["volatile"], ["vast"]]]],
	["Old Bramble", "necromancer", 19, 702, [["Reap", ["frost", "reaping"], ["leech", "power"]], ["Boneburst", ["poison"], ["volatile"]], ["Harvest", ["vast"], ["culling"]]]],
	["Tansy", "mage", 14, 533, [["Wave", ["thunder"], ["swift"]], ["Orb", ["frost", "piercing"], ["splitting"]], ["Warp", ["lightning"], ["guarding"]]]],
	["Pewter", "gladiator", 11, 0, [["Spear", ["power"], ["bleeding"]], ["Discus", ["fire"], []], ["Rally", ["guarding"], ["lasting"]]]],
	["Marrowby", "cleric", 8, 915, [["Flail", ["frost"], ["leech"]], ["Judgement", ["lightning"], []], ["Ward", ["lasting"], []]]],
	["Inkwell", "demon", 4, 0, [["Claw Rake", ["fire"], []], ["Damnation", ["power"], []], ["Hellgate", [], []]]],
]
const TOP := [["Vesper Ashdown", "warrior", 88, 241], ["Nightjar", "assassin", 83, 249], ["Kestrel Vane", "ranger", 79, 252], ["Dunmore", "cannoneer", 76, 0], ["Sable", "necromancer", 74, 0], ["Hollis", "demon", 71, 0]]
const NEAR := [["Fennimore", "tinkerer", 23, 449], ["Brindle", "brawler", 23, 0], ["YOU", "ranger", 23, 451], ["Ottoline", "spellslinger", 23, 452], ["Wick", "mage", 22, 0], ["Corbin", "warrior", 22, 0]]


func _made_up() -> void:
	WorldList.ON = true
	var day: String = M.Daily.entry(M.Daily.today())["cls"]
	var deep: Array = []
	var fast: Array = []
	for q in FRIENDS:
		deep.append({"name": q[0], "cls": q[1], "floor": q[2], "attacks": q[4], "me": q[0] == "YOU", "rank": deep.size() + 1})
		if q[3] > 0:
			fast.append({"name": q[0], "cls": day, "ms": q[3] * 1000, "me": q[0] == "YOU"})
	fast.sort_custom(func(a, b): return a["ms"] < b["ms"])
	for i in fast.size():
		fast[i]["rank"] = i + 1
	var of := func(list: Array, first: int, timed: bool) -> Array:
		return list.filter(func(q): return not timed or q[3] > 0).map(func(q): return {"name": q[0], "cls": day if timed else q[1], "me": q[0] == "YOU", "rank": first + list.filter(func(x): return not timed or x[3] > 0).find(q)}.merged({"ms": q[3] * 1000} if timed else {"floor": q[2]}))
	WorldList.told = {
		"heroes friends": {"state": "there", "rows": deep}, "daily friends": {"state": "there", "rows": fast},
		"heroes world": {"state": "there", "top": of.call(TOP, 1, false), "near": of.call(NEAR, 4310, false), "me": 4312, "all": 51870},
		"daily world": {"state": "there", "top": of.call(TOP, 1, true), "near": of.call(NEAR, 611, true), "me": 612, "all": 3204}}


func _world() -> void:
	await _town()
	M.deepest = SPREAD.duplicate()
	M.deepest_new = {}
	_day("beaten")
	_made_up()
	M.town._do("daystone")
	await _frames(4)
	for t in ["heroes", "daily"]:
		_page().do(t)
		for w in ["mine", "friends", "world"]:
			_page().do(w)
			await _read("%s, %s" % [t, w])
			await _snap("world_%s_%s" % [t, w])
	_page().do("heroes")
	_page().do("world")
	# (the player with no place yet)
	for t in ["heroes", "daily"]:
		WorldList.told[t + " world"].merge({"me": 0, "near": []}, true)
		_page().do(t)
		_page().do("world")
		await _read("%s, world, no place yet" % t)
	_page().do("heroes")
	_page().do("friends")
	_page().from = 99
	await _read("heroes, friends, the list drawn to its end")
	_line(_page().from == _page()._under and _page()._under > 0, "drawn no further than its end: %d of %d" % [_page().from, WorldList.told["heroes friends"]["rows"].size()])
	# (the longest names there can be: the widest word in front and behind, twice each, on all three)
	var ids: Array = M._hud._data["word_color"].keys().filter(func(w): return Words.data()["words"].has(w))
	var wide := {}
	for side in [1, 2]:
		var by: Array = ids.map(func(w): return [S.width(Words.skill_name("charge", [w] if side == 1 else [], [w] if side == 2 else [])), w])
		by.sort_custom(func(a, b): return a[0] > b[0])
		wide[side] = [by[0][1], by[1][1]]
	for e in WorldList.told["heroes friends"]["rows"]:
		e["attacks"] = [["Shoulder Charge", wide[1], wide[2]], ["Hellfire Bolt", wide[1], wide[2]], ["Smoke Step", wide[1], wide[2]]]
		e["floor"] = 188
	for k in [0, 99]:
		_page().from = k
		await _read("heroes, friends, the longest names there are, from %d" % k)
	await _snap("world_longest")
	_page().do("world")
	WorldList.told = {"heroes world": {"state": "missing", "says": "GAME CENTER IS NOT CONNECTED. THESE ARE YOUR OWN RECORDS.", "button": "CONNECT"}}
	await _read("heroes, not connected")
	await _snap("world_missing")
	WorldList.ON = false


# --- the game started for real ---

func _old() -> void:
	var runs := {}
	for q in [["ranger", 8, 7, 0], ["mage", 22, 21, 2], ["warrior", 4, 3, 0], ["cleric", 1, 0, 0], ["gladiator", 13, 12, 0]]:
		_hero(q[0], q[1], "ledge")
		L.cleared = q[2]
		runs[q[0]] = JSON.parse_string(JSON.stringify(Save.run_of(M)))
	# (one from before the portal's levels)
	runs["warrior"].erase("portal")
	var meta: Dictionary = Save.meta_of(M)
	meta.erase("deepest")
	meta.erase("deepestNew")
	meta["bestDelveBy"] = {"warrior": {"depth": 3, "endless": 22}}
	var first: Dictionary = runs["ranger"]
	runs.erase("ranger")
	_line(Save.write_text(JSON.stringify({"v": Save.V, "run": first, "meta": meta, Save.HEROES: runs})), "a save as it was before, five heroes")


func _file() -> Dictionary:
	return JSON.parse_string(FileAccess.get_file_as_string(Save.PATH))


func _first() -> void:
	var want := {"ranger": 7, "mage": 21, "warrior": 3, "gladiator": 12}
	_line(M.deepest == want and M.deepest_new.is_empty(), "the first start: filled from the heroes there: %s, none marked new" % str(M.deepest))
	_line(M.delve_best_by.get("warrior", {}).get("endless", 0) == 22, "the older record is another thing: %s" % str(M.delve_best_by))
	if M._title != null:
		M._resume()
	h = M.hero
	h.unhurt = true
	await _frames(20)
	_line(str(h.cls) == "ranger" and PR.level(M) == 8, "the Ranger carried on, on the way to level %d" % PR.level(M))
	await _go("floor%d" % PR.floor_of(M))
	var t: Array = await _kill()
	_line(t == ["NEW BEST: FLOOR 8 WITH THE RANGER"], "the level's boss killed: %s" % str(t))
	# (the app put away the moment after)
	M._notification(Node.NOTIFICATION_APPLICATION_PAUSED)
	_line(int(_file()["meta"]["deepest"]["ranger"]) == 8 and _file()["meta"]["deepestNew"] == ["ranger"], "the app put away: in the file %s, new %s" % [_file()["meta"]["deepest"], _file()["meta"]["deepestNew"]])


func _back() -> void:
	_line(M.deepest.get("ranger", 0) == 8 and M.deepest.get("mage", 0) == 21 and M.deepest_new.has("ranger"), "opened again: %s, new %s" % [M.deepest, M.deepest_new.keys()])
	if M._title != null:
		M._resume()
	h = M.hero
	# (the Ranger falls for good: where nobody offers to raise the fallen, it is written in the same frame)
	h.unhurt = false
	M.one_told = true
	await _go("floor%d" % PR.floor_of(M))
	M._revive = null
	h.life = 0.0
	h._fall()
	await _frames(10)
	var d := _file()
	_line(d["run"] == null and int(d["meta"]["deepest"]["ranger"]) == 8, "the Ranger dead, no such hero in the file: the best is kept, level %d" % int(d["meta"]["deepest"]["ranger"]))
	Save.others.erase("mage")
	Save.write(M, null)
	Save.read()
	M.deepest = {}
	Save.restore_meta(M, _file()["meta"])
	_line(not Save.others.has("mage") and M.deepest.get("mage", 0) == 21, "the Mage begun anew: the best is kept, level %d" % int(M.deepest.get("mage", 0)))


# --- the heads ---

func bake(d: String) -> void:
	var cc = load("res://scripts/class_cards.gd").new()
	cc.main = M
	M.add_child(cc)
	var ids: Array = cc.K["order"]
	var v := SubViewport.new()
	v.size = Vector2i(TILE.x * ids.size(), TILE.y)
	v.transparent_bg = true
	v.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	v.canvas_item_default_texture_filter = Viewport.DEFAULT_CANVAS_ITEM_TEXTURE_FILTER_NEAREST
	M.add_child(v)
	var at := {}
	for i in ids.size():
		var c: String = ids[i]
		cc._fig[c]["shown"] = cc._art[c].frame(0, 0, 0)
		var clip := Control.new()
		clip.clip_contents = true
		clip.position = Vector2(i * TILE.x, 0)
		clip.size = TILE
		v.add_child(clip)
		var big: bool = c in ["necromancer", "demon"]
		var gp := 2.0 if big else 4.0
		var n := Node2D.new()
		n.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		n.scale = Vector2.ONE * gp / (2.0 if c == "demon" else 4.0)
		n.position = Vector2(TILE.x / 2.0 - roundf(FACE[c][0] * gp), TILE.y / 2.0 - roundf(FACE[c][1] * gp))
		n.draw.connect(cc._draw_fig.bind(c, "body", n))
		clip.add_child(n)
		at[c] = i * TILE.x
	for i in 5:
		await M.get_tree().process_frame
	await RenderingServer.frame_post_draw
	var im := v.get_texture().get_image()
	im.convert(Image.FORMAT_RGBA8)
	im.save_png(d + "/heads.png")
	FileAccess.open(d + "/heads.json", FileAccess.WRITE).store_string(JSON.stringify({"w": TILE.x, "h": TILE.y, "at": at}))
	print("BAKE DONE ", ids.size())
