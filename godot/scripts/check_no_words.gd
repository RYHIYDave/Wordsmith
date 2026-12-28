## NOBODY HOLDS A WORD BEFORE LEVEL 1 IS DONE (`--only=nowords --portalrun=1 --asapp=iOS --shots=<dir>`, a user folder of its own; the owner, 28 Dec 2026: “You have classes starting with three
## runes in their inventory and they shouldn't get a word until they finish floor 1”). Every hero open, as in the build for the iPhone. `--heroes=` some of the twelve, `--old=1` the saves.
##   EACH HERO, by the real start, the later ones over the one before: the words in pouch, bag, gear and attacks at the first step in town, at the portal, on level 1 with everything on it fallen
##     and forty chests opened, home from it: none; after the wordsmith: exactly the hero's first word. The Tinkerer and the Brawler home from level 4: no more; from level 5: their own word,
##     once, not over a lesson; the game closed and opened: not twice.
##   THE SAVES: a hero of before with three words and level 1 not done loses them; one past level 1 keeps them; a hero really bought.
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
	if at < 0:
		at = 0
		list = (M._arg("heroes").split(",") if M._arg("heroes") != "" else PackedStringArray(HEROES))
		_line(CW.bought.size() == 3 and CW.paid.is_empty(), "as in the build: the words of %s are open, none bought" % [CW.bought.keys()])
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
			_line(_all().is_empty() and not M.own_word_given and M.class_words_given.is_empty(), "a Tinkerer of before, level 1 not done, saved with Hexing, Smoking twice and Finisher: opened, %s in all; her own word to come (%s)" % [_all(), not M.own_word_given])
			L.words = {"hexing": 1, "smoking": 1, "finisher": 1, "power": 1}
			L.ring_lit = true
			L.cleared = 1
			M.own_word_given = true
			_again("past")
			return
		"past":
			var w := _all()
			w.sort()
			_line(w == ["finisher", "hexing", "power", "smoking"], "the same past level 1: keeps %s" % [w])
			await _bought()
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
		M.own_word_given = true
		M.class_words_given = {"warlock": true, "tinkerer": true, "brawler": true}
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


## A hero with a word of his class's own.
func _own(c: String) -> void:
	var w: String = CW.word_of(c)
	var had := _all()
	for k in ["wordLesson", "burnLesson", "handLesson"]:
		M.talk_said[k] = [1]
	await _town(4)
	await M._wait(14.0)
	_quiet()
	_line(_all() == had and not M.own_word_given, "%s: home from level 4: still %s" % [c, _all()])
	await _town(5)
	# (a lesson up, or his page open: not then)
	M._inv.toggle()
	await M._wait(12.0)
	var over: bool = _all() == had
	M._inv.toggle()
	L.msgs.clear()
	L.say("Level 5 cleared.")
	await M._wait(3.0)
	var line: bool = _all() == had
	for i in 900:
		await M.get_tree().process_frame
		if int(L.words.get(w, 0)) > 0:
			break
	var said: Array = L.msgs.map(func(m): return str(m["text"]))
	await M._wait(14.0)
	_line(over and line and _all().count(w) == 1 and _all().size() == had.size() + 1 and M.own_word_given, "%s: home from level 5: not over an open page (%s) nor while a line is read (%s), then \"%s\"; now %s" % [c, over, line, said[-1] if not said.is_empty() else "-", _all()])
	_quiet()
	_again("kept")


func _kept(c: String) -> void:
	var w: String = CW.word_of(c)
	M._resume()
	await M._wait(20.0)
	_quiet()
	_line(M.hero.cls == c and int(L.cleared) == 5 and _all().count(w) == 1, "%s: the game closed and opened, 20 s in town: %s once: %s" % [c, w, _all()])
	_next()


## A hero really bought: the one copy, to the hero in play, home from level 5.
func _bought() -> void:
	M._resume()
	M.set_class("warrior", true)
	L.words = {"power": 1}
	M.class_words_given = {}
	CW.paid = {"warlock": true, "tinkerer": true}
	await _town(4)
	await M._wait(12.0)
	var early := _all()
	await _town(5)
	var steps: Array = []
	for i in 1500:
		await M.get_tree().process_frame
		if steps.is_empty() or steps[-1] != _all().size():
			steps.append(_all().size())
	_line(early == ["power"] and _all().count("hexing") == 1 and _all().count("smoking") == 1 and _all().size() == 3 and steps == [1, 2, 3], "the Warlock and the Tinkerer really bought, a Warrior in play: home from level 4 %s; from level 5, one after the other %s: %s" % [early, steps, _all()])
