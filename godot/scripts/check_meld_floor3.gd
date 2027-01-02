## THE FIRST MELD AFTER FLOOR 3 (`--only=meldfloor3 --portalrun=1 --part=saves`, `--only=meldstones --portalrun=1 --part=bosses|marks`; loot.gd _first_stone; the owner's pick, 30 Dec 2026: “After floor 3 (Recommended)”).
##   bosses  `--cards=yard,furnace,..` (all that are dealt) `--level=3`: that floor's boss falls to a hero without the stone. The Meldstone rises once his end has played, on floor he can walk to,
##           with the runedust of one meld; the way home breaks up only after it stands, clear of both. Fetched by hand, or, every other one, left lying: it comes as he is taken home.
##   saves   the scene begun anew as the game is closed and opened (an empty user folder): the stone lying; the stone carried; a hero of before on floor 4 and on floor 7 without it; one with it;
##           one who has given it; the next hero of a player who has had the lesson.
##   marks   home from floor 3: over whom the mark stands, one at a time: the armourer's lesson not yet seen, put off once, put off again; had.
## Last line: "MELDFLOOR3: N checks, M wrong".
extends RefCounted

const PR := preload("res://scripts/portal_run.gd")
const Save := preload("res://scripts/save.gd")
const DONES := {"wordLesson": [1], "burnLesson": [1]}
static var step := 0
static var n := 0
static var bad: Array = []
static var lay := Vector2.INF

var M
var L
var h
var dir := ""


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("MELDFLOOR3 %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func run(main, hero, d: String) -> void:
	M = main
	L = M.loot
	h = hero
	dir = d
	if M._touch != null:
		M._touch.on = false
	h.unhurt = true
	await M.get_tree().process_frame
	if step == 0:
		step = 1
	if M._title != null and step == 1:
		M._title_picked(M._arg("cls") if M._arg("cls") != "" else "mage", "normal", "town")
		await M._wait(0.5)
	match M._arg("part"):
		"saves":
			if not await _saves():
				return
		"marks":
			await _marks()
		_:
			var cards: Array = Array(M._arg("cards").split(",")) if M._arg("cards") != "" else PR.cards()
			for i in cards.size():
				await _boss_of(str(cards[i]), int(M._arg("level")) if M._arg("level") != "" else 3, i % 2 == 0)
	print("MELDFLOOR3: %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " " + str(bad)])
	M.get_tree().quit()


func _tidy() -> void:
	if M.talk_up():
		M.talk.chosen = Callable()
		M.talk.close()
	if M._inv.visible:
		M._inv.toggle()
	L.offer = ""
	M.get_tree().paused = false


func _hero_at(level: int, card: String, meld := "", dust := 0) -> void:
	_tidy()
	var p := PR.of(M)
	p["level"] = level
	p["card"] = card
	p["talk"] = {"met": true, "back": true, "life": true, "wheel": true, "trip": true, "big": 6}
	L.cleared = level - 1
	M.way_depth = level
	L.ring_lit = true
	L.quest = ""
	L.taught = true
	L.word_tried = true
	L.meld = meld
	L.meld_gave = "" if meld != "open" else "given"
	L.meld_taught = false
	L._drops = []
	M.quest610.dust = dust
	M.quest610._things = []


func _stone() -> Variant:
	for d in L._drops:
		if d["kind"] == "stone":
			return d
	return null


func _dust() -> Array:
	return M.quest610._things.filter(func(t): return t["what"] == "dust")


func _on(card: String) -> Object:
	await M.go_warp("floor%d" % int(PR.card(card)["floor"]))
	await M._wait(1.0)
	_tidy()
	for m in M._monsters.list:
		if is_instance_valid(m) and m.boss and not m.dead:
			return m
	return null


## Its boss (or both of a pair) struck dead, the hero some tiles off.
func _fells(b) -> void:
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and not m.boss and not m.dead and m.world.distance_to(b.world) < 14.0:
			M._monsters.list.erase(m)
			m.queue_free()
	var to: Vector2 = M._free_near(b.world + Vector2(4.5, 4.5))
	for k in 24:
		var q: Vector2 = b.world + Vector2.from_angle(PI / 4.0 + k * PI / 12.0 * (1 if k % 2 == 0 else -1)) * 6.0
		if M.map.fits(q.x, q.y, h.RADIUS) and M._monsters.sees(q, b.world):
			to = q
			break
	h.world = to
	h._place()
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and m.boss and not m.dead:
			m.waits = false
			m.wake_up()
	await M._wait(1.2)
	_tidy()
	var both: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and m.boss and not m.dead)
	for m in both:
		if both.size() > 1 and m == both[-1]:
			_line(_stone() == null, "one of two bosses down: no stone yet")
		m.life = 0.0
		m._die()


## Well out of the reach of the stone, which rises on our side of him.
func _steps_off(b) -> void:
	var away := false
	for k in 24:
		var q: Vector2 = b.world + Vector2.from_angle(PI / 4.0 + PI + (k + 1) / 2 * PI / 12.0 * (1 if k % 2 == 0 else -1)) * (6.0 if k < 14 else 7.5)
		if not away and M.map.fits(q.x, q.y, h.RADIUS) and M._monsters.sees(q, b.world):
			h.world = q
			away = true
	h._place()


func _boss_of(card: String, level: int, fetch: bool) -> void:
	await _hero_at(level, card)
	var b = await _on(card)
	if b == null:
		_line(false, "%s: no boss" % card)
		return
	var kind := str(b.kind)
	await _fells(b)
	var secs: float = M._monsters.list.filter(func(m): return is_instance_valid(m) and m.boss).map(func(m): return m.BossEnd.secs(m)).max() if not M._monsters.list.is_empty() else 0.0
	var t := 0.0
	var rose := -1.0
	var stood := -1.0
	var broke := -1.0
	var early := ""
	_steps_off(b)
	var before: Vector2 = h.world
	while t < 40.0 and M.home_way.state != "open":
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		_tidy()
		h.world = before
		var s: Variant = _stone()
		if s != null and rose < 0.0 and float(s["age"]) >= 0.0:
			rose = t
		if s != null and stood < 0.0 and float(s["age"]) >= L.STONE_STANDS:
			stood = t
			if dir != "" and DisplayServer.get_name() != "headless":
				h.world = M._free_near(s["at"] + Vector2(3.4, -3.0))
				before = h.world
				h._place()
				await M._wait(0.5)
				await RenderingServer.frame_post_draw
				M.get_viewport().get_texture().get_image().save_png("%s/stone_%s.png" % [dir, card])
		if broke < 0.0 and M.home_way.state == "coming":
			broke = t
		if L.meld != "":
			early = "taken at %.1f" % t
			break
	var s: Variant = _stone()
	if s == null:
		_line(false, "%s (%s): no stone after %.1f s; %s" % [card, kind, t, early])
		return
	var at: Vector2 = s["at"]
	var ds := _dust()
	var grains: int = ds.reduce(func(a, q): return a + int(q["n"]), int(M.quest610.dust))
	var want: int = 1 if not PR.leaves_dust(M) else int(M.Words.data()["melds"]["tune"]["fleshmancerDust"])
	var stands: bool = M.map.walkable(floori(at.x), floori(at.y)) and L._on_floor(at) and M.map.shut[floori(at.y) * M.map.w + floori(at.x)] == 0 and M.quest_guard._reachable(at, 0.4)
	var off: float = at.distance_to(M.home_way.at)
	var dust_off: float = ds.map(func(q): return q["at"].distance_to(M.home_way.at)).min() if not ds.is_empty() else -1.0
	_line(early == "" and rose >= secs - 0.2 and stood > rose and broke >= stood and stands and off >= 2.0 and (ds.is_empty() or dust_off >= 1.9) and grains == want, "%s, floor %d, %s: his end %.1f s; the stone rises at %.1f, stands at %.1f, the way home breaks up at %.1f, opens at %.1f; on floor %s, %.1f from where he fell, %.1f from the way home; runedust %d" % [
		card, level, kind, secs, rose, stood, broke, t, stands, at.distance_to(M._monsters.boss_at), off, grains])
	if fetch:
		h.world = M._free_near(at + Vector2(1.5, 0.0))
		h._place()
		await M._wait(2.5)
		_line(L.meld == "stone" and (level > 5 or M.quest610.dust >= 1) and _stone() == null, "%s: walked up to: the stone %s, runedust %d; the quest line: %s" % [card, L.meld, M.quest610.dust, M.guide.quest_log()])
	h.world = M.home_way.at
	h._place()
	t = 0.0
	while t < 15.0 and not (M.is_home(M.place) and not M._going):
		await M.get_tree().process_frame
		if not M._going:
			_tidy()
		t += M.get_process_delta_time()
	await M._wait(0.4)
	_line(M.is_home(M.place) and L.meld == "stone" and M.quest610.dust == want and int(L.cleared) == level, "%s: home%s: the stone %s, runedust %d; floors done %d" % [card, "" if fetch else ", the stone left lying", L.meld, M.quest610.dust, L.cleared])


# --- the mark, one at a time ---

func _home(said: Dictionary, meld := "stone", dust := 1) -> void:
	_hero_at(4, "yard", meld, dust)
	M.talk_said = said.duplicate(true)
	L.burn_tut = ""
	var f: String = L.first_word()
	L.words = {f: 2}
	M._build("town", "start")
	M._arrived()
	await M._wait(1.0)
	_tidy()


func _marks() -> void:
	await _home(DONES)
	_line(M.quest610.givers() == ["wordsmith"], "crafting shown already, the stone carried: %s" % [M.quest610.givers()])
	_line(M.meld_lesson.asks_first(), "he asks SHOW ME or NOT NOW before he takes it")
	await _home({"wordLesson": [1]})
	_line(M.quest610.givers() == ["armourer"], "crafting never answered: its mark first: %s" % [M.quest610.givers()])
	M.burn_lesson.later()
	await M._wait(0.2)
	_line(M.quest610.givers() == ["wordsmith"] and M.meld_lesson.asks_first(), "NOT NOW there: %s, and he asks" % [M.quest610.givers()])
	await _home({"wordLesson": [1], "burn_no": [1, str(M.run_seed), 2]})
	_line(M.quest610.givers() == ["wordsmith"] and M.meld_lesson.asks_first(), "crafting put off after floor 2, home from floor 3: %s, and he asks" % [M.quest610.givers()])
	M.meld_lesson.later()
	M.town.take_stone()
	await M._wait(6.0)
	_line(L.meld == "open" and M.quest610.givers() == ["armourer"], "NOT NOW at the wordsmith, the stone his: %s" % [M.quest610.givers()])
	await _home({"burnLesson": [1]})
	L.ring_lit = false
	L.words = {}
	PR.of(M)["talk"].erase("trip")
	await M._wait(0.2)
	_line(M.quest610.givers() == ["wordsmith"], "the first word not yet his: %s (due %s)" % [M.quest610.givers(), M.town.talker.due()])
	await _home(DONES.merged({"meldLesson": [1]}))
	_line(not M.meld_lesson.asks_first(), "a player who has had the lesson: he does not ask")
	M.town.take_stone()
	await M._wait(6.0)
	_line(L.meld == "open" and L.meld_gave == "given" and L.meldstone_words().all(func(w): return int(L.words.get(w, 0)) > 0) and M.quest610.givers().is_empty(), "and gets the two words with it: %s; marks %s" % [L.words, M.quest610.givers()])


# --- the game closed and opened ---

func _again() -> void:
	step += 1
	Save.write(M)
	M.get_tree().paused = false
	M.get_tree().reload_current_scene()


## Until the stone stands (or `secs`).
func _till(secs: float) -> void:
	var t := 0.0
	var at: Vector2 = h.world
	while t < secs and (_stone() == null or float(_stone()["age"]) < L.STONE_STANDS):
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		_tidy()
		h.world = at


## Floor `level` as `card`, its boss dead, `secs` waited for a stone. Whether one stands.
func _won(level: int, card: String, meld := "", dust := 0) -> bool:
	_hero_at(level, card, meld, dust)
	var b = await _on(card)
	await _fells(b)
	_steps_off(b)
	await _till(16.0)
	return _stone() != null


func _saves() -> bool:
	var b = null
	match step:
		1:
			await M._wait(0.5)
			M.talk_said.merge(DONES)
			_line(not await _won(2, "yard"), "floor 2's boss: no stone")
			_line(await _won(3, "yard"), "floor 3's boss: the stone stands")
			lay = _stone()["at"]
			_again()
			return false
		2:
			M._resume()
			await M._wait(1.0)
			_tidy()
			_line(M.place == "floor2" and _stone() != null and _stone()["at"].distance_to(lay) < 0.1 and _dust().size() == 1 and L.meld == "", "closed with the stone lying, opened: it lies there at %s, runedust %d, the way home %s" % [_stone()["at"] if _stone() != null else "-", _dust().size(), M.home_way.state])
			h.world = M._free_near(_stone()["at"] + Vector2(1.2, 0.0))
			await M._wait(2.5)
			_line(L.meld == "stone" and M.quest610.dust == 1, "taken: %s, runedust %d; he at %s, still lying %s" % [L.meld, M.quest610.dust, h.world, _dust().map(func(t): return t["at"])])
			_again()
			return false
		3:
			M._resume()
			await M._wait(1.0)
			_tidy()
			_line(M.place == "floor2" and _stone() == null and L.meld == "stone" and M.quest610.dust == 1, "closed with it carried, opened: %s, runedust %d, none lies there" % [L.meld, M.quest610.dust])
			_line(not await _won(4, "ossuary", "stone", 1), "floor 4 with the stone carried: no second")
			_line(not await _won(4, "ossuary", "open", 0) and _dust().is_empty(), "floor 4, the stone given long ago: none, no runedust")
			# (a boss just struck down, the stone still under the floor)
			_hero_at(3, "yard")
			b = await _on("yard")
			await _fells(b)
			_steps_off(b)
			await M._wait(0.5)
			_again()
			return false
		4:
			M._resume()
			await M._wait(1.0)
			_line(_stone() != null and _dust().size() == 1 and _stone()["at"].distance_to(M._monsters.boss_at) < 5.0, "closed as the boss fell: opened, the stone and the runedust lie there")
			# (a hero of before, floor 3 behind him, home without the stone)
			_hero_at(4, "ossuary")
			M.talk_said = DONES.duplicate(true)
			M._build("town", "start")
			M._arrived()
			_again()
			return false
		5:
			M._resume()
			await M._wait(0.5)
			_line(PR.level(M) == 4 and L.meld == "" and not L.meld_ask_due(), "a hero of before opened in town before floor 4, no stone")
			_line(await _won(4, "ossuary") and _dust().size() == 1, "floor 4's boss leaves it, and one runedust")
			_hero_at(7, "ledge")
			M._build("town", "start")
			M._arrived()
			_again()
			return false
		6:
			M._resume()
			await M._wait(0.5)
			_line(PR.level(M) == 7 and L.meld == "", "a hero of before opened in town before floor 7, no stone")
			_line(await _won(7, "ledge"), "floor 7's boss leaves it, runedust %s" % [_dust().map(func(t): return t["n"])])
			# (the Fleshmancer: to one with the stone his runedust alone; to one without, the stone too)
			_line(not await _won(5, "lair", "open", 1) and _dust().size() == 1 and int(_dust()[0]["n"]) == 3, "floor 5, the stone given: the Fleshmancer leaves his runedust %s and no stone" % [_dust().map(func(t): return t["n"])])
			_line(await _won(5, "lair") and _dust().size() == 1 and int(_dust()[0]["n"]) == 3 and L.meld == "", "floor 5 without it: his runedust and the stone, which stands there till it is fetched (%s)" % [L.meld])
			var t := 0.0
			var one: float = _stone()["at"].distance_to(h.world) if _stone() != null else 0.0
			while t < 12.0 and M.home_way.state != "open":
				await M.get_tree().process_frame
				t += M.get_process_delta_time()
				_tidy()
			_line(M.home_way.state == "open" and _stone() != null and _stone()["at"].distance_to(M.home_way.at) > 1.9, "the way home there opens after it, %.1f from it (he stood %.1f off)" % [_stone()["at"].distance_to(M.home_way.at) if _stone() != null else -1.0, one])
			_hero_at(4, "yard")
			M.endless = 3
			_line(await _won(4, "yard"), "past floor 20, a hero who never had it: the boss leaves it")
	return true
