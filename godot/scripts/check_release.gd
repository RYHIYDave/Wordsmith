## THE SHOPS' VERSION, ITS CHECK (release.gd), a line a thing, OK or WRONG:
##   `--only=release --release=1 --shop=fake --ad=fake --part=shop`   both stores with their stand-ins (fake_billing.gd, fake_storekit.gd): each of the nine and the pass
##             bought; broken off; not paid yet, and then paid; no net; bought before, on a new phone; restored; refunded
##   `... --part=words`    what falls, is carried, is sold, before a hero is bought and after, for every hero; the locked cards' lines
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

const FOUR := ["hexing", "reaping", "smoking", "finisher", "charging"]


static func _has(w: String, base: String) -> bool:
	return CW._made_with(w, base) or (preload("res://scripts/class_melds.gd").T()["of"].get(w, []) as Array).has(base)


## All that a level gives at each depth, `many` rolls and the shelf: word -> how often.
func _given(many: int) -> Dictionary:
	var out := {}
	for f in [6, 10, 14, 20]:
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
	_line(CW.bought.is_empty() and CW.word_of("necromancer") == "reaping" and CW.word_of("brawler") == "finisher" and CW.word_of("tinkerer") == "smoking" and CW.word_of("demon") == "",
		"three heroes have a word of their own, and nothing is bought: %s" % [CW.table()])
	for f in [6, 9, 14, 18]:
		M.set_class("warrior", true)
		M.PortalRun.as_level = f
		await M.go_to("floor%d" % f, "down")
		await _go(1.0)
		# (what they carry is what they leave; a word one only fights with cannot be found of him)
		var carried := {}
		var fights := {}
		for m in M._monsters.list:
			for w in m.carries:
				carried[str(w)] = true
			for w in m.words:
				fights[str(w)] = true
		var wrong: Array = FOUR.filter(func(b): return carried.keys().any(func(w): return _has(str(w), b)))
		_line(wrong.is_empty() and not carried.is_empty(), "floor %d, nothing bought: %d words carried, to be left behind: none of a hero for sale (%s); only fought with: %s" % [f, carried.size(), wrong,
			FOUR.filter(func(b): return fights.keys().any(func(w): return _has(str(w), b)))])
	var g := _given(1500)
	var n0: Array = FOUR.map(func(b): return _count(g, b))
	_line(n0 == [0, 0, 0, 0, 0], "nothing bought, 6000 finds and 48 shelves from floors 6 to 20: %s of %s" % [n0, FOUR])
	for q in [["tinkerer", "smoking"], ["brawler", "finisher"], ["necromancer", "reaping"], ["demon", ""]]:
		sh.owned = {q[0]: true}
		sh.changed.emit()
		var per := {}
		for c in ["warrior", "mage", q[0]]:
			M.set_class(c, true)
			var gg := _given(700)
			per[c] = FOUR.map(func(b): return _count(gg, b))
		var ok := true
		for c in per:
			for i in FOUR.size():
				if (per[c][i] > 0) != (FOUR[i] == q[1]):
					ok = false
		_line(ok, "the %s bought: %s found by every hero, no other hero's word: %s" % [q[0], q[1] if q[1] != "" else "no word more", per])
	sh.owned = {}
	sh.changed.emit()
	for c in NINE:
		print("RELEASE card: %s" % CW.comes_with(c))
	_line(NINE.all(func(c): return CW.comes_with(c).contains(" word ") == (CW.word_of(c) != "")), "a hero without a word of his own says nothing of one")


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
