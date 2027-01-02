## THE SHOPS' VERSION, ITS CHECK (release.gd), a line a thing, OK or WRONG:
##   `--only=release --release=1 --shop=fake --ad=fake --part=shop`   both stores with their stand-ins (fake_billing.gd, fake_storekit.gd): each of the nine and the pass
##             bought; broken off; not paid yet, and then paid; no net; bought before, on a new phone; restored; refunded
##   `... --part=words`    what falls, is carried, is sold, before a hero is bought and after, for every hero; the locked cards' lines
##   `... --part=foes [--owned=necromancer]`   500 deep foes, the waves and those called up: no word of a hero not bought in their names, their blows or what they leave
##   `... --part=shut`     the test page and the five taps, as an export has them: nothing opens
##   `... --part=saves`    a tester's save with a hero not bought: nothing lost, CONTINUE away, bought he goes on
##   `... --part=pass`     the one rise a floor with the pass: no ad asked for (the rest of the rise: `--only=onelife --release=1`)
##   `... --part=noad`     no ad to be had: none came, no net, no consent
##   `... --part=pics`     the pictures, landscape
##   `--only=releaseround --release=1 --shop=fake --ad=fake`   a whole round with nothing but a finger: start, a locked hero, bought, played, fallen, risen
## What a testers' build has, without the switch: check_testers.gd.
extends "res://scripts/check_test_page.gd"

const Shop := preload("res://scripts/shop.gd")
const CW := preload("res://scripts/class_words.gd")
const Bill := preload("res://scripts/fake_billing.gd")
const NINE := ["brawler", "tinkerer", "demon", "necromancer", "assassin", "cannoneer", "gladiator", "cleric", "spellslinger"]
const FREE := ["warrior", "ranger", "mage"]


class FakePlay extends "res://scripts/play_shop.gd":
	func _client_script():
		return preload("res://scripts/fake_billing.gd")


func _line(ok: bool, what: String) -> bool:
	n += 1
	if not ok:
		bad.append(n)
	print("RELEASE %02d %s: %s" % [n, "OK" if ok else "WRONG", what])
	return ok


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	R = M._revive
	M.loot.taught = true
	h.walked = 1000.0
	if M._arg("only") == "releaseround":
		M.loot.taught = false
		if M._touch != null:
			M._touch.on = true
		await _round()
	else:
		await call("_p_" + M._arg("part"))
	print("RELEASE %s DONE: %d things, %d WRONG %s" % [M._arg("part"), n, bad.size(), bad])
	M.get_tree().quit()


func _few() -> void:
	for i in 4:
		await M.get_tree().process_frame


# --- the stores ---

func _shop_on(store: String, kit = null, file := "user://check_owned.cfg"):
	var s = Shop.new()
	s.use_args = false
	s.keep = file
	M.add_child(s)
	s.ios = store == "iOS"
	if store == "iOS":
		s.open_store("iOS", kit)
	else:
		s.play = FakePlay.new()
		s.on = s.play.start(s)
	return s


func _fresh_phone() -> void:
	if FileAccess.file_exists("user://check_owned.cfg"):
		DirAccess.remove_absolute(ProjectSettings.globalize_path("user://check_owned.cfg"))


func _p_shop() -> void:
	var ids: Array = NINE.map(func(c): return "hero_" + c) + ["no_ads"]
	_line(Shop.Release.on() and not Shop.ALL_HEROES_OPEN and Shop.IOS_SHOP and not Shop.Release.live_ads(), "one switch: heroes for sale, the iPhone's shop on, real ads off")
	var ads = preload("res://scripts/admob_ads.gd").new()
	_line(ads.unit() == ads.TEST_UNIT_ANDROID, "the ad asked for is Google's test ad: %s" % ads.unit())
	ProjectSettings.set_setting(Shop.Release.LIVE, true)
	var real: String = ads.unit()
	Shop.Release._on = false
	var off_: String = ads.unit()
	Shop.Release._on = true
	ProjectSettings.set_setting(Shop.Release.LIVE, null)
	_line(real == ads.REAL_UNIT_ANDROID and off_ == ads.TEST_UNIT_ANDROID, "live_ads: the game's own unit, and only in the shops' version")
	for store in ["Android", "iOS"]:
		_fresh_phone()
		Bill.account = {}
		Bill.acked = {}
		Bill.answer = "ok"
		Bill.net = true
		var kit = null if store == "Android" else preload("res://scripts/fake_storekit.gd").new()
		var s = _shop_on(store, kit)
		await _few()
		var asked: Array = Bill.asked if store == "Android" else kit.asked.filter(func(a): return a[0] == "products")[0][1]["productIDs"]
		var a1 := asked.duplicate()
		var a2 := ids.duplicate()
		a1.sort()
		a2.sort()
		_line(a1 == a2 and not asked.has("hero_warlock"), "%s is asked for the nine and the pass, not for the Warlock: %s" % [store, asked])
		_line(NINE.all(func(c): return s.locked(c)) and not FREE.any(func(c): return s.locked(c)) and not s.locked("warlock") and s.can_restore() == (store == "iOS"),
			"%s: the nine locked; Warrior, Mage and Ranger free; RESTORE %s" % [store, s.can_restore()])
		# broken off
		if store == "Android":
			Bill.answer = "cancel"
		else:
			kit.answer = "userCancelled"
		s.buy("demon")
		await _few()
		_line(s.locked("demon") and s.busy == "" and s.why == "", "%s: a purchase broken off: still locked, nothing under way, no message" % store)
		# no net
		if store == "Android":
			Bill.net = false
		else:
			kit.answer = "error"
		s.buy("demon")
		await _few()
		_line(s.locked("demon") and s.busy == "" and s.why.contains("cannot reach"), "%s: no net: \"%s\"" % [store, s.why])
		Bill.net = true
		# not paid yet, then paid
		if store == "Android":
			Bill.answer = "pending"
		else:
			kit.answer = "pending"
		s.buy("demon")
		await _few()
		var waiting: String = s.why
		var still: bool = s.locked("demon")
		if store == "Android":
			Bill.account["hero_demon"] = 1
			s.notification(Node.NOTIFICATION_APPLICATION_RESUMED)
		else:
			kit.account["hero_demon"] = true
			kit._say("purchase", kit._tx("hero_demon", "success"))
		await _few()
		_line(still and waiting.contains("waiting for the payment") and not s.locked("demon"), "%s: not paid yet: locked, \"%s\"; once paid: open" % [store, waiting])
		if store == "Android":
			_line(Bill.acked.has("hero_demon"), "Android: the purchase is confirmed to Google")
			Bill.answer = "ok"
		else:
			kit.answer = "success"
		# each of the nine, and the pass
		var each: Array = []
		for c in NINE + [Shop.PASS]:
			if c == "demon":
				continue
			s.buy(c)
			var busy: bool = s.busy == c
			await _few()
			each.append(busy and s.owned.has(c) and not s.locked(c) and s.busy == "")
		_line(each.size() == 9 and each.all(func(x): return x) and s.has_pass(), "%s: the other eight and the pass bought one after another: %s" % [store, each])
		if store == "Android":
			_line(ids.all(func(i): return Bill.acked.has(i)), "Android: all ten confirmed to Google (else Google pays the player back after three days)")
		else:
			_line(kit.finished.size() == 10, "iPhone: all ten finished with Apple (%d)" % kit.finished.size())
		s.free()
		# the same phone started with no net: what was bought is there
		Bill.net = false
		var off = _shop_on("Android")
		await _few()
		_line(NINE.all(func(c): return not off.locked(c)) and off.has_pass(), "started again with no net: all that was bought is open")
		off.free()
		Bill.net = true
		# a new phone
		_fresh_phone()
		if store == "iOS":
			kit.synced = false
			kit.updating = false
		var s2 = _shop_on(store, kit)
		if store == "iOS":
			await _few()
			_line(NINE.all(func(c): return s2.locked(c)), "iPhone, a new phone that has not heard from Apple: the nine locked")
			s2.restore()
		for i in 3:
			await _few()
		_line(NINE.all(func(c): return not s2.locked(c)) and s2.has_pass(), "%s: bought before, on a new phone%s: all ten are there. %s" % [store, "" if store == "Android" else ", RESTORE", s2.said])
		# refunded
		if store == "Android":
			Bill.account.erase("hero_cleric")
			s2.notification(Node.NOTIFICATION_APPLICATION_RESUMED)
		else:
			kit.refund("hero_cleric")
		await _few()
		_line(s2.locked("cleric") and not s2.locked("demon"), "%s: paid back: the Cleric locked again, the others open" % store)
		s2.free()
	# a build whose store does not answer at all
	_fresh_phone()
	var none = Shop.new()
	none.use_args = false
	none.keep = "user://check_owned.cfg"
	M.add_child(none)
	none.buy("demon")
	_line(none.locked("demon") and none.why.contains("cannot reach"), "no store at all: the nine stay locked, and BUY says: \"%s\"" % none.why)
	none.free()


# --- the words ---

const FOUR := ["hexing", "reaping", "smoking", "finisher", "charging", "lurking", "defiant", "dueling", "ruthless", "vengeful", "unholy"]
## (each of the nine, his word)
const HIS := {"brawler": "finisher", "tinkerer": "smoking", "demon": "unholy", "necromancer": "reaping", "assassin": "lurking", "cannoneer": "ruthless", "gladiator": "defiant", "cleric": "vengeful", "spellslinger": "dueling"}


static func _has(w: String, base: String) -> bool:
	return CW._made_with(w, base) or (preload("res://scripts/class_melds.gd").T()["of"].get(w, []) as Array).has(base)


## All that a level gives at each depth, `many` rolls and the shelf: word -> how often.
func _given(many: int) -> Dictionary:
	var out := {}
	for f in [6, 10, 14, 20]:
		M.PortalRun.as_level = f
		for i in many:
			var w: String = M.loot.tilt_word(str(M.loot.drops_at(f).pick_random()))
			out[w] = int(out.get(w, 0)) + 1
		for c in 12:
			M.loot.cleared = f
			M.loot.roll_word_stock(f)
			for w in M.loot.word_stock:
				out[str(w)] = int(out.get(str(w), 0)) + 1
	return out


func _count(g: Dictionary, base: String) -> int:
	var k := 0
	for w in g:
		if _has(str(w), base):
			k += int(g[w])
	return k


func _p_words() -> void:
	var sh = M.shop
	_line(CW.bought.is_empty() and NINE.all(func(c): return CW.word_of(c) == HIS[c]), "each of the nine has a word of his own, and nothing is bought: %s" % [CW.table()])
	var g := _given(1500)
	var n0: Array = FOUR.map(func(b): return _count(g, b))
	_line(n0.max() == 0, "nothing bought, 6000 finds and 48 shelves from floors 6 to 20: %s of %s" % [n0, FOUR])
	# (and every meld made with his word is refused at the Meldstone, till he is bought)
	var melds: Dictionary = M.Words.data()["melds"]["of"]
	for c in NINE:
		var mine: Array = melds.keys().filter(func(w): return (melds[w] as Array).has(HIS[c]))
		var shut: bool = CW.withheld(HIS[c]) and mine.all(func(w): return CW.withheld(w)) and CW.meld_refused(HIS[c], "power") != ""
		sh.owned = {c: true}
		sh.changed.emit()
		var per := {}
		for p in ["warrior", "mage", c]:
			M.set_class(p, true)
			var gg := _given(500)
			per[p] = FOUR.map(func(b): return _count(gg, b))
		var ok := true
		for p in per:
			for i in FOUR.size():
				if (per[p][i] > 0) != (FOUR[i] == HIS[c]):
					ok = false
		# (a meld of two heroes' words wants them both)
		var open: bool = not CW.withheld(HIS[c]) and mine.all(func(w): return CW.withheld(w) == (melds[w] as Array).any(func(o): return o != HIS[c] and FOUR.has(o))) and CW.meld_refused(HIS[c], "power") == ""
		_line(ok and shut and open, "the %s bought: %s found by every hero, no other hero's word: %s; its %d melds refused before (%s) and made after (%s)" % [c, HIS[c], per, mine.size(), shut, open])
		sh.owned = {}
		sh.changed.emit()
	for c in NINE:
		print("RELEASE card: %s" % CW.comes_with(c))
	_line(NINE.all(func(c): return CW.comes_with(c).contains(" word %s." % str(M.Words.word(HIS[c])["name"]).to_upper())), "the locked card of each of the nine names his word")
	# (THE LEXICON: none of them on its pages before the hero is bought or the word found)
	var none := func(_w): return false
	var on_pages := func() -> Array: return CW.lex_pages(none).reduce(func(o, p): return o + p["words"], [])
	var before: Array = on_pages.call()
	sh.owned = {"cleric": true}
	sh.changed.emit()
	var after: Array = on_pages.call()
	sh.owned = {}
	sh.changed.emit()
	var found: Array = CW.lex_pages(func(w): return w == "lurking").reduce(func(o, p): return o + p["words"], [])
	_line(not FOUR.any(func(w): return before.has(w)) and after.size() == before.size() + 1 and after.has("vengeful") and found.has("lurking") and found.size() == before.size() + 1,
		"the Lexicon: no word of a hero not bought (%d words); the Cleric bought, Vengeful too; Lurking found in an old save, it is there" % before.size())


# --- the foes ---

## Who is not owned: [hero, word] of the table.
func _not_mine() -> Array:
	return CW.table().keys().filter(func(c): return not CW.bought.has(c)).map(func(c): return str(CW.table()[c]))


## `--owned=` none, one hero, or all nine: 500 foes of the deep floors, laid as in play, and the strongholds' waves, the packs called up: no word of a hero not bought in what they
## fight with, in what they carry, in their names; and every boss carries all his words.
func _p_foes() -> void:
	var not_mine := _not_mine()
	var fronts := not_mine.map(func(b): return str(M.Words.word(b)["front"]))
	var n_foes := 0
	var with_words := 0
	var bosses := 0
	var wrong: Array = []
	var mine := {}
	var round_ := 0
	while n_foes < 500 and round_ < 3:
		for f in [14, 16, 17, 19, 13, 18]:
			M.PortalRun.as_level = f + round_ * 6
			M.visit_seed = -1
			await M.go_to("floor%d" % f, "down")
			await _go(0.3)
			for m in M._monsters.list:
				if not is_instance_valid(m) or m.dead:
					continue
				n_foes += 1
				with_words += int(not m.words.is_empty())
				for w in (m.words as Array) + (m.half as Array) + (m.carries as Array):
					if not_mine.any(func(b): return _has(str(w), b)):
						wrong.append([f, m.title, w])
					for c in CW.bought:
						if CW.table().has(c) and _has(str(w), str(CW.table()[c])):
							mine[w] = int(mine.get(w, 0)) + 1
				if fronts.any(func(q): return (" " + str(m.title) + " ").contains(" " + q + " ")):
					wrong.append([f, m.title])
				if m.boss and not m.words.is_empty():
					bosses += 1
					if m.carries.size() != m.words.size():
						wrong.append([f, m.title, m.words, m.carries])
		round_ += 1
	# (the strongholds' waves, and the bells' tough ones: called up as the game calls them)
	var called := 0
	for f in [13, 14, 15]:
		var file: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/floor%d/monsters.json" % f))
		var tough: Array = []
		for L in file.get("bells", {}).get("tough", []):
			tough.append_array(L if L is Array else [L])
		for d in tough + (file["monsters"] as Array).filter(func(d): return (d.get("words", []) as Array).any(func(w): return not_mine.any(func(b): return _has(str(w), b)))):
			if d.get("boss", false) or M._monsters._any.is_empty():
				continue
			# (the words of that one, on one of a kind this floor has)
			var t: Dictionary = (M._monsters._any.values()[0] as Dictionary).duplicate(true)
			for k in ["words", "half", "name", "rarity"]:
				if d.has(k):
					t[k] = d[k].duplicate() if d[k] is Array else d[k]
			t["carries"] = []
			var m = M._monsters.call_up_as(t, h.world + Vector2(2, 0), 9000 + called, Vector2(1, 0), true)
			if m == null:
				continue
			called += 1
			for w in (m.words as Array) + (m.half as Array):
				if not_mine.any(func(b): return _has(str(w), b)):
					wrong.append(["called up", m.title, w])
	_line(n_foes >= 500 and bosses > 0 and (called > 0 or not_mine.size() < 3) and wrong.is_empty(), "%d bought: %d foes of the deep floors (%d with words, %d bosses who leave every word of their names), %d called up: %d with the word of a hero not bought %s; with a bought hero's word: %s" % [
		CW.bought.size(), n_foes, with_words, bosses, called, wrong.size(), wrong.slice(0, 4), mine])


# --- the test page, shut ---

## As an export is: the test switches shut (they are open only where the editor or a debug build runs), and a former tester's file with everything on, and his mark, on the phone.
func _p_shut() -> void:
	var TS := preload("res://scripts/test_switches.gd")
	DirAccess.make_dir_recursive_absolute(TP.FOLDER)
	for q in [[TP.FILE, JSON.stringify({"rows": TP.ROWS.map(func(r): return r[0]), "starts": 0})], [TP.MARK, "1"]]:
		var f := FileAccess.open(q[0], FileAccess.WRITE)
		f.store_string(q[1])
		f.close()
	var all_on := func(release: bool) -> Array:
		# (the same build, its setting as the workflow writes it)
		ProjectSettings.set_setting(Shop.Release.SETTING, release)
		TS._open = false
		TS._args = null
		TS._said = null
		TP._gate = null
		TP._on = null
		TP.TEST_PAGE = true
		Shop.Release._on = null
		var given := TS.args()
		return [TP.gate(), TP.on(), TP.tester(), DP.on(), TP.folder(), given.size(), TS.arg("shop"), TS.arg("run")]
	var testers: Array = all_on.call(false)
	var shops: Array = all_on.call(true)
	_line(testers.slice(0, 4) == [true, true, true, true] and testers[4] == TP.FOLDER, "the check can tell: with the test page switched on in a testers' build the same file counts: %s" % [testers])
	_line(shops.slice(0, 4) == [false, false, false, false] and shops[4] == TP.HOME and shops[6] == "" and shops[7] == "1", "the shops' version: no page, no row, no tester, no five taps; the real saves; no stand-in shop, and the game's own ways still on: %s" % [shops])
	# (the taps themselves: on the word Paused, and on VERSION; in a testers' build they open the page, in the shops' version nothing)
	for release in [false, true]:
		all_on.call(release)
		DP.taps = []
		M._mini.show_panel("pause")
		await _go(0.5)
		for i in 5:
			if DP.on() and DP.host == null:
				DP.pause_tap(M._mini)
			elif DP.host == null:
				await _tap(Vector2(1266, 308) / 2.0 * 1.0)
		var paused: bool = DP.host != null
		if paused:
			DP.host = null
		M._mini.open = ""
		M.get_tree().paused = false
		DP.taps = []
		var ts = M.title_up("town")
		ts.page = "about"
		await _go(0.5)
		var v: Rect2 = ts._about_layout()["view"]
		var at := Vector2(v.position.x + 20.0, v.position.y + (float(ts._ab_rows[0][2]) if not ts._ab_rows.is_empty() else 0.0) + 3.0)
		for i in 5:
			if ts.page == "about":
				ts._about_press(at)
		_line(paused == not release and (ts.page == "diag") == not release, "five taps on Paused and on VERSION, %s: %s" % ["the shops' version" if release else "a testers' build", "the hidden page opens both times" if not release else "nothing opens"])
		M._title_down()
		await _go(0.3)


# --- a tester's saves ---

func _p_saves() -> void:
	var was_run: Dictionary = M.Save.run_of(M)
	M.set_class("demon", true)
	var demon: Dictionary = JSON.parse_string(JSON.stringify(M.Save.run_of(M)))
	demon["cls"] = "demon"
	demon["level"] = 12
	demon["words"] = {"reaping": 2, "hexing": 1, "power": 3}
	M.Save.restore_run(M, demon)
	M._restored = demon
	_line(M.loot.words.get("reaping") == 2 and M.loot.words.get("hexing") == 1, "a tester's Demon read: his words are still his, Reaping and Hexing too")
	var other: Dictionary = demon.duplicate(true)
	other["cls"] = "cleric"
	M.Save.others = {"cleric": other, "warrior": was_run}
	var ts = M.title_up("town")
	await _go(0.5)
	_line(M.shop.locked("demon") and not ts._items().any(func(i): return i[0] == "resume"), "the start screen: no CONTINUE onto a hero not bought; its buttons %s" % [ts._items().map(func(i): return i[1])])
	await _snap_to("saves_title")
	ts.page = "options"
	var without: bool = ts._items().any(func(i): return i[0] == "adchoice")
	R.ads().form = true
	var with_: bool = ts._items().any(func(i): return i[0] == "adchoice")
	ts._pressed("adchoice")
	_line(not without and with_ and R.ads().changed == 1, "OPTIONS: AD CHOICES only for a player with a consent message, and it opens it again")
	await _snap_to("options")
	R.ads().form = false
	ts.page = "menu"
	ts.open_cards()
	await _go(0.6)
	var cc = ts.cards
	cc.chosen = "demon"
	await _go(0.3)
	_line(cc._locked("demon") and not cc._saved("demon") and cc._saved("warrior"), "his card: locked, the Warrior's goes on; it says: \"%s\"" % cc._nu._say("demon", cc._layout())[0])
	await _snap_to("saves_card")
	var went := [""]
	cc.carried.connect(func(c): went[0] = c)
	cc.picked.connect(func(c, _m): went[0] = "new " + c)
	cc.press_at(cc._layout()["confirm"].get_center())
	await _go(1.0)
	_line(M.shop.owned.has("demon") and cc._saved("demon") and went[0] == "", "BUY: the Demon is open, his save is there again, and CONTINUE stands on his card")
	_line(ts._items().any(func(i): return i[0] == "resume"), "and the start screen has CONTINUE again")
	_line(M.Save.others.has("cleric") and int(M.Save.others["cleric"]["level"]) == 12 and M._restored["words"]["reaping"] == 2, "no save was changed or lost")


func _snap_to(name: String) -> void:
	if DisplayServer.get_name() != "headless":
		await M._snap("%s/%s.png" % [dir, name])


# --- the rise with the pass ---

func _p_pass() -> void:
	_line(M.shop.has_pass(), "the pass is the player's (--owned=no_ads)")
	await M.go_to("floor2", "down")
	await _go(1.0)
	h.unhurt = false
	h.stays_down = true
	await _die()
	_line(R.state == "asking" and R.has_pass() and R._ads.asked == 0, "fallen with the pass: the question, no ad asked for")
	await _go(1.3)
	await _snap_to("fall_pass")
	R.press("yes")
	await _go(0.5)
	_line(h.alive and R.how == "pass" and R._ads.asked == 0 and absf(h.life / h.max_life - 0.5) < 0.05, "RISE AGAIN: up at once with half his life, %d ads played" % R._ads.shown)
	await _go(2.5)
	await _die()
	_line(R.state != "asking", "fallen again on the same floor: no second rise")


func _die() -> void:
	# (struck by the nearest of the floor's own)
	var by = null
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and not m.boss and (by == null or m.world.distance_to(h.world) < by.world.distance_to(h.world)):
			by = m
	for i in 300:
		if not h.alive:
			break
		h._invuln = 0.0
		h.unhurt = false
		h.hurt_by(h.max_life * 20.0, "phys", [], {}, by)
		await _go(1.0 / 30.0)
	await _go(3.0, func() -> bool: return R.state == "asking" or M._mini.open == "death")
	print("RELEASE fallen: alive %s, %s, the question %s, open %s, for nothing %s, ads %s, on %s, mode %s, risen on %s" % [h.alive, M.place, R.state, M._mini.open, R.for_nothing(), R.ads(), R.can_offer(), M.hero_mode, M.risen_on])


# --- no ad to be had ---

func _p_noad() -> void:
	h.stays_down = true
	var f := 2
	for how in ["none came", "no net or no consent"]:
		R._ads.answer = "no_fill"
		R._ads.can = how == "none came"
		await M.go_to("floor%d" % f, "down")
		f += 1
		await _go(1.0)
		await _die()
		await _go(1.3)
		var first: bool = R.for_nothing()
		if how == "none came":
			_line(R.state == "asking" and not first, "%s: the question offers the ad first" % how)
			R.press("yes")
			await _go(0.1)
			_line(R.state == "asking" and R.for_nothing() and not h.alive, "%s: asked for, no ad there: the question again, now for nothing" % how)
			await _go(1.3)
		_line(R.state == "asking" and R.for_nothing() and not h.alive, "%s: RISE AGAIN, without an ad" % how)
		await _snap_to("fall_" + how.replace(" ", "_"))
		R.press("yes")
		await _go(0.5)
		_line(h.alive and R.how == "free" and absf(h.life / h.max_life - 0.5) < 0.05 and R._ads.shown == 0, "%s: up with half the life, for nothing" % how)
		await _go(2.5)


# --- the pictures ---

func _p_pics() -> void:
	var ts = M.title_up("town")
	await _go(0.5)
	ts.open_cards()
	await _go(0.8)
	var cc = ts.cards
	cc.pointer = Vector2(2, 2)
	var P: Array = (M._arg("who") if M._arg("who") != "" else "warrior,tinkerer,demon,necromancer").split(",")
	for c in P:
		cc.chosen = c
		await _go(0.6)
		await _snap_to("cards_" + c)
	M._title_down()
	await _go(0.5)
	M._mini.show_panel("pause")
	await _go(0.6)
	await _snap_to("pause")


# --- a whole round by finger ---

func _round() -> void:
	RenderingServer.render_loop_enabled = DisplayServer.get_name() == "headless"
	_line(M._restored.is_empty() and _title() != null, "a new player, the start screen up")
	await _go(1.0)
	await _tap(_button("title:new"))
	await _go(3.0, func() -> bool: return _title() != null and _title().get("cards") != null)
	var cc = _title().get("cards")
	if not _line(cc != null, "NEW GAME touched: the heroes"):
		return
	await _go(0.6)
	var who: String = M._arg("hero") if M._arg("hero") != "" else "tinkerer"
	var L: Dictionary = cc._layout()
	var ids: Array = cc.K["order"]
	await _tap((L["cards"][ids.find(who)] as Rect2).get_center() * 2.0 + cc.global_position)
	await _go(0.4)
	_line(cc.chosen == who and cc._locked(who) and cc._buy_label(who).begins_with("BUY"), "the %s touched: locked, %s" % [who, cc._buy_label(who)])
	await _look("round_1_locked")
	await _tap((cc._layout()["confirm"] as Rect2).get_center() * 2.0 + cc.global_position)
	await _go(1.2)
	_line(M.shop.owned.has(who) and not cc._locked(who) and M._title != null, "BUY touched: bought, and the game waits for CONFIRM")
	await _look("round_2_bought")
	await _go(1.5)
	await _tap((cc._layout()["confirm"] as Rect2).get_center() * 2.0 + cc.global_position)
	var there: bool = await _go(25.0, func() -> bool: return M._title == null and str(M.hero.cls) == who and M.town != null)
	if not _line(there, "CONFIRM touched: the %s in town" % who):
		return
	h = M.hero
	R = M._revive
	if not _line(await _go(10.0, func() -> bool: return M.talk_up()), "the first talk opens"):
		return
	await _go(0.5)
	await _tap((M.talk._skip as Rect2).get_center() + M.talk.position)
	await _go(0.5)
	var gate = M.town.portal
	h.world = M._free_near(Vector2(gate.at.x + 1.7, gate.at.y + 5.2))
	h._place()
	await _go(6.0)
	await _tap(M.town.way_out.on_screen().get_center())
	preload("res://scripts/check_warp_hand.gd").plain(M)
	there = await _go(40.0, func() -> bool: return not M.is_home(M.place) and not M._going and h.scene_pace == 0.0 and not (M.ahead != null and M.ahead.going))
	if not _line(there, "the portal touched: %s" % M.place):
		return
	await _go(2.0)
	var from: Vector2 = h.world
	await _thumb_to(func(): return from + Vector2(3, 3), 1.0, func(): return false)
	if h.world.distance_to(from) < 0.8:
		await _thumb_to(func(): return from + Vector2(-3, -3), 1.0, func(): return false)
	_line(h.world.distance_to(from) > 0.8, "the thumb walks, %.1f tiles" % h.world.distance_to(from))
	await _look("round_3_floor")
	await _die()
	await _go(1.3)
	if not _line(R.state == "asking" and not R.for_nothing(), "fallen: the question, with an ad to be had"):
		return
	await _look("round_4_question")
	var yes := _hit("yes")
	if not _line(yes != Vector2.INF, "WATCH AND RISE there"):
		return
	R._ads.answer = "closed"
	await _tap(yes)
	await _go(5.0, func() -> bool: return R.state == "asking")
	_line(R.state == "asking" and not h.alive and R._note != "", "the ad shut early: \"%s\"" % R._note)
	await _go(1.3)
	R._ads.answer = "reward"
	await _tap(_hit("yes"))
	await _go(0.5)
	await _look("round_5_ad")
	var up: bool = await _go(8.0, func() -> bool: return h.alive)
	_line(up and absf(h.life / h.max_life - 0.5) < 0.05 and R.how == "ad", "the ad watched to its end: risen with half the life")
	await _look("round_6_risen")
	_line(M.risen_on == str(M.place), "the one rise of this floor is used")


func _hit(what: String) -> Vector2:
	for q in R._hits:
		if str(q[1]) == what:
			return (q[0] as Rect2).get_center() * 2.0 + R.global_position
	return Vector2.INF
