## THE MELDSTONE'S QUEST (`--only=stonequest --portalrun=1 --shots=<dir> --part=floors|marks|screen`, guide.gd stone_step; the owner, 30 Dec 2026: “Make sure you get a quest to pick up the
## meldstone and bring it to the wordsmith”).
##   floors  floors 3, 5 and 7: the stone stands, taken, home, given: the line, the quests' rune, the map's mark and the finger at each step, each step closed and opened; floor 3 also with the
##           stone left lying, a royal card in hand, and past floor 20.
##   marks   home with the stone: crafting not yet answered, put off, had; the talk that waits first; never two marks; a hero who has given it, a test hero, the day's floor: nothing.
##   screen  the three steps, a picture each: everything whole, nothing on another.
## Last line: "STONEQUEST: N checks, M wrong".
extends "res://scripts/check_meld_floor3.gd"

const SAYS := {"lies": "Pick up the MELDSTONE.", "carry": "Bring the MELDSTONE to the WORDSMITH in town.", "give": "Give the MELDSTONE to the WORDSMITH."}


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("STONEQUEST %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func run(main, hero, d: String) -> void:
	M = main
	L = M.loot
	h = hero
	dir = d
	h.unhurt = true
	h.walked = 1000.0
	await M.get_tree().process_frame
	match M._arg("part"):
		"marks":
			await _lone()
		"screen":
			await _screen()
		_:
			for q in [[3, "yard"], [5, "lair"], [7, "ledge"]]:
				if M._arg("floor") == "" or int(M._arg("floor")) == q[0]:
					await _floor(q[0], q[1])
	print("STONEQUEST: %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " " + str(bad)])
	M.get_tree().quit()


## What is shown now: the line, the map's marks, the finger, the runes over the townsfolk.
func _shown() -> Dictionary:
	for i in 12:
		await M.get_tree().process_frame
	var b: Dictionary = M._hud.shown_banner
	var map = M._mini.plain
	map._in = 0.0
	return {"text": str(b.get("text", "")), "sub": str(b.get("sub", "")), "map": map._marks().map(func(q): return q[0]), "finger": not M.guide.gesture.is_empty(), "marks": M.quest610.givers()}


func _is(step: String, tag: String, more := true) -> void:
	# (a word just found, and what a boss's end holds back, have the place first)
	var t := 0.0
	while t < 25.0 and str(M._hud.shown_banner.get("sub", "")) != SAYS[step] and M.guide.quest_log().is_empty():
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		L.offer = ""
	var s: Dictionary = await _shown()
	var ways := true
	match step:
		"lies":
			ways = s["map"].has("stone") and not s["finger"]
		"carry":
			ways = not s["map"].has("stone") and (not M.home_way.open() or s["map"].has("home"))
		"give":
			ways = s["finger"] == s["marks"].has("wordsmith") and s["marks"].size() == 1
	if step != "give" and s["text"] == "":
		var l: Array = M.guide.quest_log()
		_line(l == [["THE MELDSTONE", SAYS[step]]] and M.guide.stone_step() == step and ways and more, "%s: at the left %s; on the map %s; marks %s" % [tag, l, s["map"], s["marks"]])
		return
	_line(M.guide.stone_step() == step and s["text"] == "THE MELDSTONE" and s["sub"] == SAYS[step] and ways and more, "%s: \"%s / %s\"; on the map %s; finger %s; marks %s" % [tag, s["text"], s["sub"], s["map"], s["finger"], s["marks"]])


## The box at the top gone, the line stands at the left, and no other of the old quests' with it.
func _then_left(step: String, tag: String, least := 3.0) -> void:
	var t := 0.0
	while t < 12.0 and M._hud.shown_banner.get("text", "") == "THE MELDSTONE":
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		_tidy()
	_line(t > least and M.guide.quest_log() == [["THE MELDSTONE", SAYS[step]]] and M._hud.shown_banner.get("text", "") != "ROYAL CARDS", "%s: after %.1f s at the left: %s; at the top \"%s\"" % [tag, t, M.guide.quest_log(), M._hud.shown_banner.get("text", "")])


## Closed and opened: the same run out of its save, as the game opens it.
func _reopened() -> void:
	Save.write(M)
	var f: Dictionary = Save.read()
	var k = f["run"].get("keep")
	_tidy()
	L.meld = ""
	L._drops = []
	M.talk_said = {}
	M.set_class(str(f["run"]["cls"]), true)
	Save.restore_meta(M, f["meta"])
	Save.restore_run(M, f["run"])
	h = M.hero
	h.unhurt = true
	if k is Dictionary:
		var Keep = preload("res://scripts/floor_keep.gd")
		M._build(str(k["place"]), "start")
		Keep.put_back(M, k)
	else:
		M._build("town", "start")
		M._arrived()
	await M._wait(1.0)
	_tidy()


func _floor(level: int, card: String) -> void:
	var tag := "floor %d" % level
	_hero_at(level, card)
	M.talk_said = DONES.duplicate(true)
	if level == 3:
		L.cards = {"queen": 1}
		M.guide.royal = "queen"
		M.guide.royal_t = 6.0
	var b = await _on(card)
	await _fells(b)
	_steps_off(b)
	_line(M.guide.stone_step() == "", "%s: his boss falling: no line of it yet" % tag)
	await _till(25.0)
	await _is("lies", "%s, the stone stands" % tag)
	await _then_left("lies", tag)
	await _reopened()
	await _is("lies", "%s, closed and opened" % tag)
	h.world = M._free_near(_stone()["at"] + Vector2(1.0, 0.0))
	h._place()
	var t := 0.0
	while L.meld == "" and t < 5.0:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	_line(L.meld == "stone" and M.guide.stone_step() == "carry", "%s, taken: the next step at once" % tag)
	await _is("carry", "%s, carried" % tag)
	await _then_left("carry", tag)
	t = 0.0
	while M.home_way.state != "open" and t < 15.0:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		_tidy()
	await _reopened()
	await _is("carry", "%s, carried, closed and opened, the way home %s" % [tag, M.home_way.state])
	h.world = M.home_way.at
	h._place()
	t = 0.0
	while t < 15.0 and not (M.is_home(M.place) and not M._going):
		await M.get_tree().process_frame
		if not M._going:
			_tidy()
		t += M.get_process_delta_time()
	await _is("give", "%s, home" % tag)
	await _reopened()
	await _is("give", "%s, home, closed and opened" % tag)
	await _given(tag)
	if level != 3:
		return
	# (the stone left lying, and the light taken)
	_hero_at(3, card)
	b = await _on(card)
	await _fells(b)
	_steps_off(b)
	await _till(25.0)
	t = 0.0
	while M.home_way.state != "open" and t < 15.0:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		_tidy()
	_line(M.guide.stone_step() == "lies", "the way home open, the stone still lying: still the first step")
	h.world = M.home_way.at
	h._place()
	t = 0.0
	while t < 15.0 and not (M.is_home(M.place) and not M._going):
		await M.get_tree().process_frame
		if not M._going:
			_tidy()
		t += M.get_process_delta_time()
	await _is("give", "left lying, home with it")
	# (past floor 20)
	_hero_at(4, card)
	M.endless = 3
	M.in_endless = true
	await _on(card)
	M.in_endless = true
	L.meldstone_rises(M._free_near(h.world + Vector2(5, 0)), 0.0)
	await _till(5.0)
	await _is("lies", "past floor 20")
	M.in_endless = false
	M.endless = 0


## The stone handed over: the quest is over.
func _given(tag: String) -> void:
	M.town.take_stone()
	await M._wait(7.0)
	_tidy()
	var s: Dictionary = await _shown()
	_line(L.meld == "open" and M.guide.stone_step() == "" and s["text"] != "THE MELDSTONE", "%s, given: the quest is over (\"%s\", marks %s)" % [tag, s["text"], s["marks"]])


func _lone() -> void:
	await _home({"wordLesson": [1]})
	await _is("give", "crafting not yet answered", M.quest610.givers() == ["armourer"])
	M.burn_lesson.later()
	_tidy()
	await _is("give", "NOT NOW there", M.quest610.givers() == ["wordsmith"])
	await _home({"wordLesson": [1], "burn_no": [1, str(M.run_seed), 2]})
	await _is("give", "crafting put off a floor before", M.quest610.givers() == ["wordsmith"])
	await _home(DONES)
	L.cards = {"queen": 1}
	await _is("give", "a royal card in hand, crafting had")
	L.cards = {"queen": 2}
	await _is("give", "a pair in hand")
	M.town._do("meld") if M.town.prompt[1] == "meld" else M.meld_lesson.ask_first()
	await M._wait(0.6)
	var s: Dictionary = await _shown()
	_line(M.talk_up() and M.guide._stone_line().is_empty() and M.guide.stone_step() == "give", "he is spoken to: the line gives way")
	_tidy()
	await _is("give", "gone away from him, nothing given")
	L.cards = {}
	await _given("then")
	for q in ["open", ""]:
		await _home(DONES, q, 0)
		s = await _shown()
		_line(M.guide.stone_step() == "" and s["text"] != "THE MELDSTONE", "the stone \"%s\": nothing" % q)
	await _home(DONES)
	M.trial = 3
	_line(M.guide.stone_step() == "", "a test hero: nothing")
	M.trial = 0
	M.practice = true
	_line(M.guide.stone_step() == "", "the practice room: nothing")
	M.practice = false


func _snap(name_: String) -> void:
	await M._wait(0.2)
	if DisplayServer.get_name() == "headless":
		return
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, name_])


func _screen() -> void:
	var card: String = M._arg("cards") if M._arg("cards") != "" else "canyon"
	_hero_at(3, card)
	M.talk_said = DONES.duplicate(true)
	if M._arg("step") != "give":
		var b = await _on(card)
		await _fells(b)
		_steps_off(b)
		await _till(25.0)
		await _is("lies", "the stone stands")
		await _snap("1_lies")
		h.world = M._free_near(_stone()["at"] + Vector2(1.0, 0.0))
		h._place()
		await M._wait(3.0)
		var t := 0.0
		while M.home_way.state != "open" and t < 15.0:
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
			_tidy()
		await _snap("2_carry")
		await _then_left("carry", "carried", 0.0)
		await M._wait(3.0)
		await _snap("2b_carry_left")
		return
	# (where the software renderer falls over the town, "Illegal instruction": GALLIUM_OVERRIDE_CPU_CAPS=avx)
	_hero_at(4, "yard", "stone", 1)
	M.talk_said = DONES.duplicate(true)
	L.words = {L.first_word(): 2}
	M._build("town", "start")
	M._arrived()
	await M._wait(1.0)
	_tidy()
	await _is("give", "home")
	await _snap("3_give")
	h.world = M._spot_near(M.town.smith_at(), 3.0, h.world)
	h._place()
	await M._wait(1.0)
	await _snap("3b_give_near")
