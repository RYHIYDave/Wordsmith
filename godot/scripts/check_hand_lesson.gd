## THE FIRST HAND, SHOWN AT THE STRANGER (hand_lesson.gd): `--only=handlesson --royallesson=1 --shots=<dir> --phone=1266x585 --touch=1 --part=...`, by touches as a phone sends them, with the
## hands of the wordsmith's check (check_smith_lessons.gd).
##   walk: (`--some=1,2`) a new player with one card, to both ends; a pair, three, two pairs, a full house and four of a kind his own.
##   more: `--some=1,2`: 1 NOT NOW three times, 2 SKIP at every step, 3 the app closed at every step, 4 a full bag, one at a time in town, the second hero, a hand traded by himself, 5 keys, a pad.
##   texts: every line of every hand there is, held to say_rules.json. screens, steps, film: as the wordsmith's.
## Last line: "HAND <part>: N checks, M wrong".
extends "res://scripts/check_smith_lessons.gd"

const RC := preload("res://scripts/act3/royal_cards.gd")
const HL := preload("res://scripts/hand_lesson.gd")
const HAD := {"wordLesson": [1], "burnLesson": [1], "royalCard": [1]}

## (the cards the next hero holds)
var holds := {"queen": 1}


func _line(ok: bool, what: String) -> bool:
	n += 1
	if not ok:
		bad.append(n)
	print("HAND %s %02d %s: %s" % [part, n, "OK" if ok else "WRONG", what])
	return ok


func _forge() -> Vector2:
	return M.town.stranger_at()


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	loot = M.loot
	inv = M._inv
	lesson = "hand"
	B = M.hand_lesson
	part = M._arg("part") if M._arg("part") != "" else "walk"
	film = part == "film"
	M._touch.on = true
	M._touch.fake_now = 100000
	RenderingServer.render_loop_enabled = DisplayServer.get_name() == "headless" or film
	var k0 := 0
	match part:
		"walk":
			for q in [[{"queen": 1}, false], [{"princess": 1}, true], [{"princess": 1, "prince": 1}, false], [{"queen": 2}, true], [{"king": 3}, false], [{"king": 2, "prince": 2}, false], [{"queen": 3, "princess": 2}, true],
					[{"prince": 4}, false]]:
				k0 += 1
				if _wants(k0):
					await _walk_hand(q[0], q[1])
		"more":
			await _more()
		"texts":
			_texts()
		"screens":
			await _screens()
		"steps":
			await _steps()
		"film":
			await _film()
	print("HAND %s: %d checks, %d wrong%s" % [part, n, bad.size(), "" if bad.is_empty() else " " + str(bad)])


## Hero `c` home from level 4 with these cards.
func _with_cards(c: String, cards: Dictionary, said := HAD, bag := 2) -> void:
	_put_down(c, {"level": 5, "way": 5, "cleared": 4, "depth": 4, "oneLife": true, "ring": true, "asked": true}, {"met": true, "trip": true, "wheel": true, "life": true, "big": 5}, said.duplicate(true))
	loot.taught = true
	loot.word_tried = true
	loot.cards = cards.duplicate()
	loot.won_hand = []
	_attacks({[0, "front"]: loot.first_word()})
	loot.bag = []
	for i in bag:
		loot.bag.append(loot._piece_of(3, i % 2))
	await _town()


func _till_he_asks() -> bool:
	await _use()
	await _until(func(): return M.talk_up() and not M.talk.choices.is_empty(), 60)
	await _frames(14)
	return M.talk_up() and M.talk.choices == ["SHOW ME", "NOT NOW"]


func _begin(c: String) -> bool:
	await _with_cards(c, {"queen": 1} if not both else {"queen": 3, "princess": 2})
	return await _till_he_asks()


func _way(way: int) -> String:
	return ["trade", "keep"][way]


func _cards() -> Dictionary:
	return loot.cards.duplicate()


func _is_due() -> bool:
	return HL.waits(M)


func _walk_hand(cards: Dictionary, keep: bool) -> void:
	await _with_cards("warrior", cards)
	var own: bool = not loot.hands().is_empty()
	var tag := "%s, %s" % [str(cards), "kept" if keep else "traded"]
	_line(M.quest610.givers() == ["stranger"] and M.town.prompt[1] == "royalcards", "%s: the stranger's mark %s" % [tag, M.quest610.givers()])
	if not _line(await _till_he_asks() and _cards() == cards and not inv.visible, "%s: asked, nothing given yet: %s" % [tag, M.talk.lines if M.talk_up() else "-"]):
		return
	await _choice(0)
	var now := _cards()
	var sum := func(d: Dictionary) -> int: return d.values().reduce(func(a, b): return int(a) + int(b), 0)
	_line(sum.call(now) == sum.call(cards) + (0 if own else 1) and M.talk_said.has(HL.GIVEN) == not own and not loot.hands().is_empty(), "%s: SHOW ME: he holds %s" % [tag, now])
	var had: int = loot.bag.size()
	var pays: Dictionary = RC.hand_pays(B.hand)
	var lines: Array = []
	for k in range(1, 5):
		if not _line(await _asked(k), "%s: %s: \"%s\" / \"%s\"" % [tag, B._count(), B.line(), B.tells()]):
			return
		lines += [B.line(), B.tells()]
		if k == 1:
			_line(inv.visible and inv.svc == "stranger" and inv.gm_cards, "%s: his page open on the cards" % tag)
		await _tap(Vector2(12, M.get_viewport().get_visible_rect().size.y - 12))
		if B.step != k or B._flare <= 0.0:
			_line(false, "%s: a touch elsewhere at step %d" % [tag, k])
		if k == 4:
			if keep:
				_line(_cards() == now and loot.bag.size() == had, "%s: the cards his, nothing traded: %s" % [tag, now])
			else:
				var lv := clampi(loot._town_power() + int(pays["plus"]), 1, 25)
				_line(loot.bag.size() == had + int(pays["n"]) and B.won.size() == int(pays["n"]) and B.won.all(func(it): return int(it["rarity"]) == int(pays["rarity"]) and int(it["ilvl"]) == lv) and sum.call(_cards()) == sum.call(now) - RC.hand_cards(B.hand).size(),
					"%s: %s; won %s, of level %d (last level %d); cards left %s" % [tag, B.wins(B.hand), B.won.map(func(it): return it["name"]), lv, loot._town_power(), _cards()])
		await _touch_it("keep" if keep else "trade")
	await _frames(20)
	_line(_said_well(lines).is_empty(), "%s: every line names its thing %s" % [tag, _said_well(lines)])
	_line(not B.up() and not inv.visible and not M.get_tree().paused and M.talk_said.has(HL.DONE) and M.quest610.givers().is_empty(), "%s: DONE: in town, nothing open, no mark" % tag)
	await _beside()
	await _use()
	_line(inv.visible and inv.svc == "stranger" and not M.talk_up(), "%s: used again: his page, as ever" % tag)
	inv.toggle()
	await _frames(4)


func _more() -> void:
	var c := "warrior"
	if _wants(1):
		var there: bool = await _begin(c)
		for k in 3:
			var asked: bool = there if k == 0 else await _till_he_asks()
			await _choice(1)
			await _frames(6)
			var page: bool = inv.visible and inv.svc == "stranger" and inv.gm_cards
			if inv.visible:
				inv.toggle()
			await _beside()
			var quiet: bool = not _is_due() and M.quest610.givers().is_empty() and M.town.prompt[1] == "stranger"
			await _next_level()
			_line(asked and page and quiet and _is_due() == (k < 2) and _cards() == {"queen": 1} and not M.talk_said.has(HL.GIVEN), "NOT NOW, time %d: his cards' page (%s), no mark on this level (%s), no card given; the next level won: %s" % [k + 1, page, quiet,
				"asked again" if _is_due() else "never again"])
	if _wants(2):
		for k in range(1, 4):
			await _begin(c)
			var there: bool = await _on_to(k)
			await _tap(B.skip_r.get_center() + B.position)
			await _frames(6)
			_line(there and not B.up() and not inv.visible and not M.get_tree().paused and not _is_due() and _cards() == {"queen": 2}, "SKIP at step %d: over, both cards his: %s" % [k, _cards()])
	if _wants(3):
		await _begin(c)
		await _again()
		_line(M.quest610.givers() == ["stranger"] and _cards() == {"queen": 1}, "closed on the question: the mark is there, one card")
		for k in range(1, 5):
			await _begin(c)
			var there: bool = await _on_to(k)
			var had := [_cards(), loot.bag.size()]
			await _again()
			if k == 4:
				_line(there and not _is_due() and [_cards(), loot.bag.size()] == had and had == [{}, 3], "closed at step 4: traded once, the gear his, not asked again: %s" % [had])
				continue
			var to_end: bool = _is_due() and await _till_he_asks() and str(M.talk.lines[0]).contains("already") and await _on_to(3)
			_line(there and to_end and [_cards(), loot.bag.size()] == had and had[0] == {"queen": 2}, "closed at step %d: asked again, no third card: %s" % [k, had])
			B.touch("skip")
			await _frames(4)
	if _wants(4):
		# A FULL BAG, for one piece and for four
		for q in [[{"queen": 1}, loot.BAG], [{"prince": 4}, loot.BAG - 3]]:
			await _with_cards(c, q[0], HAD, q[1])
			await _use()
			var said: String = M.talk.lines[0] if M.talk_up() else "-"
			var one: bool = M.talk_up() and M.talk.choices == ["OK"]
			await _choice(0)
			await _frames(6)
			_line(one and inv.visible and inv.gm_cards and _cards() == q[0] and not M.talk_said.has(HL.GIVEN), "a bag with %d free places: %s" % [loot.BAG - int(q[1]), said])
			inv.toggle()
			await _frames(4)
			loot.bag = []
			await _beside()
			_line(await _till_he_asks(), "room made: asked")
			M.talk.chosen = Callable()
			M.talk.close()
		# ONE AT A TIME: the armourer, the stranger, the meld
		await _with_cards(c, {"queen": 1}, {"wordLesson": [1], "royalCard": [1]})
		loot.meld = "open"
		M.quest610.dust = 3
		await _frames(4)
		var order: Array = [M.quest610.givers()]
		M.talk_said["burnLesson"] = [1]
		await _frames(4)
		order.append(M.quest610.givers())
		M.talk_said[HL.DONE] = [1]
		await _frames(4)
		order.append(M.quest610.givers())
		_line(order == [["armourer"], ["stranger"], ["wordsmith"]], "all three waiting: one mark at a time: %s" % [order])
		# THE SECOND HERO, and one who has no card
		await _with_cards("mage", {"king": 2}, {"wordLesson": [1], "burnLesson": [1], "royalCard": [1], "handLesson": [1]})
		_line(M.quest610.givers().is_empty() and M.town.prompt[1] == "stranger", "the player's second hero: no mark")
		await _with_cards(c, {})
		_line(M.quest610.givers().is_empty(), "no card: no mark")
		# (the gift of a hero fallen since: one card, none given again)
		await _with_cards(c, {"queen": 1}, {"wordLesson": [1], "burnLesson": [1], "royalCard": [1], "handCard": [1]})
		_line(not _is_due(), "the second card given once already, and one card held: no mark, nothing is given twice")
		loot.cards["queen"] = 2
		await _frames(3)
		_line(_is_due(), "a pair of his own again: the mark")
		# TRADED BY HIMSELF
		inv.open_service("stranger")
		inv.gm_cards = true
		inv._svc_press("cd_hand", RC.key_of(loot.hands()[0]))
		inv._svc_press("cd_in", null)
		inv.toggle()
		await _frames(4)
		_line(M.talk_said.has(HL.DONE) and M.quest610.givers().is_empty(), "a hand traded by himself: nothing left to show")
	if _wants(5):
		await _begin(c)
		M._touch.on = false
		for i in 5:
			if i > 0:
				await _asked(i)
			await _frames(6)
			Input.action_press("interact")
			await _frames(2)
			Input.action_release("interact")
		await _frames(20)
		_line(not B.up() and _cards() == {} and loot.bag.size() == 3 and not inv.visible and M._mini.open == "", "with keys: E through to the end: the pair traded")
		await _begin(c)
		M._touch.on = true
		await _on_to(3)
		M._touch.on = false
		Input.action_press("pause")
		await _frames(2)
		Input.action_release("pause")
		_line(await _asked(4) and B.kept and _cards() == {"queen": 2} and M._mini.open == "", "Esc at step 3: the cards kept, no pause panel")
		B.touch("done")
		await _frames(20)
		M._touch.on = true
		await _begin(c)
		var one: bool = await _on_to(1)
		M._pad.fake = {"axes": [0, 0, 0, 0, 0, 0], "buttons": ["A"]}
		await _frames(3)
		M._pad.fake = {"axes": [0, 0, 0, 0, 0, 0], "buttons": []}
		var two: bool = await _asked(2)
		M._pad.fake = {"axes": [0, 0, 0, 0, 0, 0], "buttons": ["B"]}
		await _frames(3)
		_line(one and two and not B.up() and not inv.visible, "with a controller: A goes on, B is SKIP")
		M._pad.fake = null
		M._touch.on = true


## Every hand there is: its lines written out, held to the rules every text of the game is held to.
func _texts() -> void:
	var rules: Array = JSON.parse_string(FileAccess.get_file_as_string("res://scripts/say_rules.json"))["rules"]
	var all := {"princess": 4, "prince": 4, "queen": 4, "king": 4}
	for q in RC.hands_from(all):
		B.hand = q
		var L: Array = []
		for k in [1, 2, 3]:
			B.step = k
			L += [B.line(), B.tells()]
		B.step = 0
		L += [B._whose() + " stay with you.", "You hold %s already." % B._called(q)]
		var fails: Array = []
		for s in L:
			for r in rules:
				if RegEx.create_from_string("(?i)" + str(r[1])).search(s) != null:
					fails.append([r[0], s])
			if s.count(". ") > 1:
				fails.append("long: " + s)
		_line(fails.is_empty(), "%s: %s%s" % [RC.key_of(q), " / ".join(L), "" if fails.is_empty() else " %s" % [fails]])


func _steps() -> void:
	for way in 2:
		both = false
		_line(await _begin("warrior"), "he is asked")
		if way == 0:
			await _snap("0_asks")
		await _choice(0)
		if way == 0:
			await _frames(12)
			await _snap("0_given")
		for k in range(1, 5):
			_line(await _asked(k), "step %d: %s" % [k, B.line()])
			B.ring_t = 0.72 * B.Light.ROUND
			await _frames(24)
			if way == 0 or k == 4:
				await _snap("%d%s" % [k, "" if way == 0 else "_kept"])
			await _touch_it(_way(way))
		await _frames(10)


func _film() -> void:
	var layer := CanvasLayer.new()
	layer.layer = 90
	_mark = _Marks.new()
	_mark.c = self
	_mark.process_mode = Node.PROCESS_MODE_ALWAYS
	layer.add_child(_mark)
	M.add_child(layer)
	RenderingServer.render_loop_enabled = false
	await _with_cards("warrior", {"queen": 1})
	await _until(func(): return M._speech.talk_line.is_empty(), 300)
	RenderingServer.render_loop_enabled = true
	print("HAND film: from frame %d" % Engine.get_process_frames())
	await _frames(75)
	await _hud_tap(M._hud._use_button)
	await _until(func(): return M.talk_up() and not M.talk.choices.is_empty(), 60)
	await _frames(105)
	await _choice(0)
	for k in range(1, 5):
		await _asked(k)
		await _frames([0, 130, 90, 125, 170][k])
		await _touch_it("trade")
	await _frames(40)
	_line(not B.up() and M.talk_said.has(HL.DONE), "the film is through, frame %d" % Engine.get_process_frames())
