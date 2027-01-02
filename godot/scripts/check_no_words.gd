## NOBODY HOLDS A WORD BEFORE LEVEL 1 IS DONE (`--only=nowords --portalrun=1 --asapp=iOS --shots=<dir>`, a user folder of its own; the owner, 28 Dec 2026: “You have classes starting with three
## runes in their inventory and they shouldn't get a word until they finish floor 1”). Every hero open, as in the build for the iPhone. `--heroes=` some of the twelve, `--old=1` the saves.
##   EACH HERO, by the real start, the later ones over the one before: the words in pouch, bag, gear and attacks at the first step in town, at the portal, on level 1 with everything on it fallen
##     and forty chests opened, home from it: none; after the wordsmith: exactly the hero's first word. The Tinkerer and the Brawler home from level 5, the game closed and opened: no more.
##   `--old=1` A HERO OF BEFORE with three words and level 1 not done loses them; one past level 1 keeps them. THE POOL, on the iPhone, Android and Windows with every hero open: Smoking, Finisher
##     and Hexing fall and stand in the wordsmith's shop on level 6, never on level 5; for a player who owns none of their heroes, never.
##   `--part=share`  how many of 4000 finds and 4000 runes carried are a hero's own word, levels 5 to 20, asked on a floor, with every hero open and with one bought alone
## Last line: "NOWORDS: N checks, M wrong".
extends RefCounted

const PR := preload("res://scripts/portal_run.gd")
const Save := preload("res://scripts/save.gd")
const CW := preload("res://scripts/class_words.gd")
const HEROES := ["warrior", "ranger", "mage", "brawler", "tinkerer", "demon", "necromancer", "assassin", "cannoneer", "gladiator", "cleric", "spellslinger"]
## (the scene is loaded anew between two heroes, as in play)
static var list: Array = []
static var at := -1
static var after := ""
static var n := 0
static var bad: Array = []

var M
var L


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("NOWORDS %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


## Every word the hero in play has: in the pouch, set in an attack, burned in or found on gear.
func _all() -> Array:
	var out: Array = []
	for w in L.words:
		for i in int(L.words[w]):
			out.append(str(w))
	for i in 3:
		out += (M.hero.loadout.fronts(i) + M.hero.loadout.behinds(i)).filter(func(x): return x != null)
	for it in L.bag + L.gear.values():
		if it is Dictionary:
			out += (it.get("words", []) as Array) + (it.get("imbues", []) as Array)
	return out


func _town(cleared: int) -> void:
	L.cleared = cleared
	PR.of(M)["level"] = cleared + 1
	M.way_depth = cleared + 1
	M._build("town", "start")
	M._arrived()
	await M._wait(0.3)


func _quiet() -> void:
	if M.talk_up():
		M.talk.chosen = Callable()
		M.talk.close()
	if M._inv.visible:
		M._inv.toggle()
	M.get_tree().paused = false


func _again(then: String) -> void:
	after = then
	Save.write(M)
	M.get_tree().paused = false
	M.get_tree().reload_current_scene()


func run(main, hero, _d: String) -> void:
	M = main
	L = M.loot
	if M._touch != null:
		M._touch.on = false
	hero.unhurt = true
	await M.get_tree().process_frame
	if M._arg("part") == "share":
		await _share()
		_end()
		return
	if at < 0:
		at = 0
		list = (M._arg("heroes").split(",") if M._arg("heroes") != "" else PackedStringArray(HEROES))
		_line(CW.bought.size() == CW.table().size(), "as in the build: the words of %s are in the pool" % [CW.bought.keys()])
		M._title_picked(list[0], "normal", "town")
		after = "begun"
	match after:
		"next":
			# (the saved hero stands behind the start screen: the next one begun over him)
			after = "begun"
			M._title_picked(list[at], "normal", "town")
			return
		"begun":
			await _hero(list[at])
			return
		"kept":
			await _kept(list[at])
			return
		"old":
			_line(_all().is_empty(), "a Tinkerer of before, level 1 not done, saved with Hexing, Smoking twice and Finisher: opened, %s in all" % [_all()])
			L.words = {"hexing": 1, "smoking": 1, "finisher": 1, "power": 1}
			L.ring_lit = true
			L.cleared = 1
			_again("past")
			return
		"past":
			var w := _all()
			w.sort()
			_line(w == ["finisher", "hexing", "power", "smoking"], "the same past level 1: keeps %s" % [w])
			_pool()
	_end()


func _next() -> void:
	at += 1
	if at < list.size():
		_again("next")
	elif M._arg("old") == "1":
		M.hero.cls = "tinkerer"
		L.words = {"hexing": 1, "smoking": 2, "finisher": 1}
		for i in 3:
			for side in ["front", "behind"]:
				while M.hero.loadout.take(i, side, 0) != "":
					pass
		L.ring_lit = false
		L.cleared = 0
		_again("old")
	else:
		_end()


func _end() -> void:
	print("NOWORDS: %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " " + str(bad)])
	M.get_tree().quit()


func _hero(c: String) -> void:
	var seen := {}
	await M._wait(0.4)
	seen["first step in town"] = _all()
	# (what another hero laid by in the Lexicon is not to be had yet)
	L.lexicon = {"hexing": 1}
	var no: String = L.withdraw_word("hexing")
	seen["from the Lexicon"] = _all()
	await M._wait(4.0)
	_quiet()
	M.hero.world = M._spot_near(M.town.way_out.at if M.town.way_out != null and "at" in M.town.way_out else M.hero.world, 1.5, M.hero.world)
	M.hero._place()
	await M._wait(0.5)
	seen["at the portal"] = _all()
	var who: String = M.hero.cls
	# LEVEL 1, everything on it fallen, its boss too
	M.go_warp("floor1")
	await M._wait(1.5)
	_quiet()
	M.hero.unhurt = true
	var fell := 0
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and not m.dead:
			m._die()
			fell += 1
	for i in 40:
		L.from_chest(M.hero.world, i % 2 == 0)
	await M._wait(0.5)
	var lie: int = L._drops.filter(func(d): return d["kind"] == "word").size()
	# (every piece of gear that lies there, put in the bag as far as there is room)
	for d in L._drops:
		if d.get("item") is Dictionary and L.bag.size() < L.BAG:
			L.bag.append(d["item"])
	seen["level 1 done"] = _all()
	_quiet()
	M.go_home()
	for i in 600:
		await M.get_tree().process_frame
		if M.is_home(M.place) and not M._going:
			break
	await M._wait(0.5)
	seen["home from level 1"] = _all()
	var none: bool = seen.values().all(func(q): return q.is_empty())
	_line(who == c and none and lie == 0 and no != "" and fell > 10 and M.is_home(M.place) and int(L.cleared) == 1, "%s: %s; %d fallen and 40 chests on level 1, %d words lie there; the Lexicon: \"%s\"; levels done %d" % [c, ", ".join(seen.keys().map(func(k): return "%s %d" % [k, seen[k].size()])), fell, lie, no, L.cleared])
	# THE WORDSMITH
	_quiet()
	for k in ["met", "back", "life", "wheel", "trip"]:
		PR.of(M)["talk"][k] = true
	M.town.talker._heard()
	# (he asks first whether to show the word: word_lesson.gd)
	var asked := ""
	if M.talk_up() and M.talk._asks():
		asked = str(M.talk.lines[-1])
		M.talk._choose("NOT NOW")
	for i in 900:
		await M.get_tree().process_frame
		if not _all().is_empty():
			break
	_line(_all() == [L.first_word()], "%s: after the wordsmith: %s" % [c, _all()])
	_quiet()
	if c in ["tinkerer", "brawler"]:
		await _own(c)
		return
	_next()


## A hero whose class adds a word to the pool: never handed over.
func _own(_c: String) -> void:
	for k in ["wordLesson", "burnLesson", "handLesson"]:
		M.talk_said[k] = [1]
	await _town(5)
	await M._wait(20.0)
	_quiet()
	_again("kept")


func _kept(c: String) -> void:
	M._resume()
	await M._wait(20.0)
	_quiet()
	_line(M.hero.cls == c and int(L.cleared) == 5 and _all() == [L.first_word()], "%s: home from level 5, 20 s in town, the game closed and opened, 20 s more: still %s" % [c, _all()])
	_next()


## (ASKED IN TOWN: whether a word falls is right here, HOW OFTEN is not, the town deals from a shorter list: `--part=share` asks that on a floor)
## What falls, what a monster carries and what the wordsmith sells on level `lv`: how often each of the three words, of 4000, 2000 and 200 shelves.
func _found(lv: int) -> Dictionary:
	PR.as_level = lv
	var out := {}
	for w in CW.owned_words() + ["hexing", "smoking", "finisher"] + (preload("res://scripts/hero_words.gd").IDS if preload("res://scripts/hero_words.gd").switched() else []):
		out[w] = [0, 0, 0]
	for i in 4000:
		var w: String = L._found()
		if out.has(w):
			out[w][0] += 1
	for i in 2000:
		var w: String = L.drop_ok(L.tilt_word(str(L.words_found_at(lv).pick_random())))
		if out.has(w):
			out[w][1] += 1
	for i in 200:
		L.cleared = i
		L.roll_word_stock(lv)
		for w in L.word_stock:
			if out.has(w):
				out[w][2] += 1
	PR.as_level = 0
	return out


func _share() -> void:
	L.ring_lit = true
	# (on a floor, not in town: what falls goes by the level he stands on, loot.gd power)
	M._title_picked("warrior", "normal", "town")
	await M._wait(0.5)
	_quiet()
	L.ring_lit = true
	M._build("floor2", "down")
	M._arrived()
	await M._wait(0.5)
	for who in [CW.table().keys(), ["cleric"]]:
		CW.bought = {}
		for c in who:
			CW.bought[c] = true
		var own: Array = CW.all_words()
		for lv in [5, 6, 7, 8, 9, 10, 11, 12, 15, 20]:
			PR.as_level = lv
			seed(4000 + lv)
			var here: Array = L.drops_at(L.power())
			var n_ := [0, 0]
			var other := {}
			for i in 4000:
				for k in 2:
					var w: String = L._found() if k == 0 else L.drop_ok(L.tilt_word(str(L.words_found_at(lv).pick_random())))
					n_[k] += int(own.has(w))
					if k == 0:
						other[w] = int(other.get(w, 0)) + 1
			var mine: Array = own.filter(func(w): return other.has(w)).map(func(w): return other[w])
			var rest: Array = here.filter(func(w): return not own.has(w)).map(func(w): return int(other.get(w, 0)))
			print("SHARE %s level %d (the game reckons %d): of 4000 found %d a hero's own (%.0f%%), of 4000 carried %d (%.0f%%); %d other words here; each own word %s to %s times, each other %s to %s" % ["all heroes" if who.size() > 1 else "the Cleric alone",
				lv, L.power(), n_[0], n_[0] / 40.0, n_[1], n_[1] / 40.0, rest.size(), mine.min() if not mine.is_empty() else 0, mine.max() if not mine.is_empty() else 0, rest.min(), rest.max()])
	PR.as_level = 0


func _pool() -> void:
	L.ring_lit = true
	for os in ["iOS", "Android", "Windows"]:
		CW._as_app = os
		CW.sync(M.shop)
		var five := _found(5)
		var six := _found(6)
		_line(CW.bought.size() == CW.table().size() and five.values().all(func(q): return q == [0, 0, 0]) and six.size() == CW.table().size() and six.values().all(func(q): return q.min() > 0), "%s, every hero open: level 5 %s; level 6 (found, carried, in the shop) %s" % [os, five, six])
	CW._as_app = ""
	CW.sync(M.shop)
	var none: Array = [5, 6, 12].map(func(lv): return _found(lv))
	_line(CW.bought.is_empty() and none.all(func(d): return d.values().all(func(q): return q == [0, 0, 0])), "a player who owns none of them: levels 5, 6 and 12: %s" % [none])
