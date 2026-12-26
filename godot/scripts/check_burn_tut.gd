## CHECKS: THE FIRST BURN, TAUGHT AT THE ARMOURER (loot.gd BURN_TUT, burn_tut_give, burn_tut; town.gd _first_burn; guide.gd its
## banner and SKIP; hud.gd the INVENTORY button pointed at; inventory.gd and burn_tut.gd its steps; save.gd burnTut). His words, 10 Dec
## 2026, 22:17: “I’d like one of the earlier quests, maybe the armorer’s first quest with the stoker, to give a crafting tutorial.”
## The switch is off in the game: this check puts it on for itself and puts back what it found.
##   `--only=burntut --shots=<dir>` (with `--fixed-fps 30`; for the pictures `--phone=1266x585 --touch=1`): off, the hand-in as today
##   (his word, nothing else); on, for each of the six classes: the hand-in gives his word and a plain weapon of his own kind, which
##   the word will burn onto; the Warrior through every step, each pictured (s1 ... s6), nothing burned unless BURN IT is pressed,
##   then never again (the same hand-in again, the screen opened again, the save read back); then SKIP at each step, CANCEL and the
##   screen closed mid-way, BURN IT pressed (the Ranger), and never for the practice room, a test hero, an endless level.
##   `--burnfilm=1`: instead, the Warrior's walk through it filmed, 30 pictures a second (<dir>/film/NNNN.jpg, then
##   <dir>/burn_tut.mp4 by ffmpeg).
## A line each, OK or WRONG; the last line BURNTUT: N checks, M wrong.
extends RefCounted

const Loot := preload("res://scripts/loot.gd")
const Words := preload("res://scripts/words.gd")
const Save := preload("res://scripts/save.gd")
const Guide := preload("res://scripts/guide.gd")

const CLASSES := ["warrior", "ranger", "mage", "warlock", "tinkerer", "brawler"]

var M
var h
var loot
var inv
var n := 0
var bad: Array = []
var dir := ""
var film := false
var frame := 0


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("BURNTUT %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


## A picture with the pointer's edge lit (it pulses three times a second: hud.gd's own beat).
func _snap(name: String) -> void:
	if dir == "" or film:
		return
	var t := 0.0
	var clock = inv if inv.visible else M._hud
	while int(floorf(float(clock._t) * 3.0)) % 2 != 0 and t < 0.5:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	await M._snap(dir + "/" + name + ".png")


## A while: waited, or, filming, every frame of it kept.
func _hold(secs: float) -> void:
	if not film:
		await M._wait(secs)
		return
	for i in int(secs * 30.0):
		await M.get_tree().process_frame
		await RenderingServer.frame_post_draw
		var img: Image = M.get_viewport().get_texture().get_image()
		img.save_jpg("%s/film/%04d.jpg" % [dir, frame], 0.9)
		frame += 1


func _said(text: String) -> bool:
	for hd in M._speech.heard:
		if str(hd[1]) == text:
			return true
	for m in loot.msgs:
		if str(m["text"]).contains(text):
			return true
	return false


func _inner(line: String) -> String:
	var a := line.find("\"")
	return line.substr(a + 1, line.rfind("\"") - a - 1)


func _forge() -> Vector2:
	for s in M.town.data.get("stations", []):
		if str(s["kind"]) == "armourer":
			return Vector2(float(s["x"]), float(s["y"]))
	return Vector2(19.5, 7.5)


## A hero of class `c` back in town with floor 3's furnace out, the armourer's reward due; his first word set on Strike, a few
## pieces in his bag, and no word to spare yet.
func _hero(c: String) -> void:
	if inv.visible:
		inv.toggle()
	seed(11)
	M.set_class(c, true)
	loot.taught = true
	loot.word_tried = true
	loot.quest_given = true
	loot.ring_lit = true
	loot.quest = ""
	loot.furnace = "out"
	loot.meld_ask = false
	loot.meld = ""
	loot.burn_tut = ""
	loot.level = 7
	for k in loot.words.keys():
		loot.words[k] = 0
	loot.bag = [loot._piece_of(3, 1), loot._piece_of(3, 0), loot._piece_of(4, 2), loot._piece_of(3, 0)].filter(func(it): return int(it.get("rarity", 0)) < 3 and str(it.get("slot", "")) != "mainhand")
	loot.derive()
	M._speech.heard.clear()
	loot.msgs.clear()
	h.walked = 5.0
	M.way_depth = 4
	await M.go_to("town", "gate")
	await M._wait(0.8)
	h.world = M._spot_near(_forge(), 1.4, h.world)
	await M._wait(0.5)


## The armourer used with his reward due: E, as a player does.
func _hand_in() -> void:
	await M._key(KEY_E)
	await M._wait(0.2)


## The tutor piece's place in the bag, or -1.
func _tutor() -> int:
	for i in loot.bag.size():
		if loot.bag[i] is Dictionary and loot.bag[i].get("tutor", false):
			return i
	return -1


func _st() -> Dictionary:
	return inv._bt.shown


## A tap on a place of the gear screen as it is laid out (inventory.gd _pressed and _released: what a finger's tap does there).
func _tap(r: Rect2) -> void:
	var at := r.get_center()
	inv._mouse = at
	inv._pressed(at)
	inv._released(at)
	# (a finger lifted leaves nothing pointed at)
	inv._mouse = Vector2(-1000, -1000)
	inv.queue_redraw()
	await M.get_tree().process_frame
	await _drawn()


func _tap_button(action: String) -> bool:
	for b in inv._bt.buttons:
		if b[1] == action:
			await _tap(b[0])
			return true
	return false


func _tile_of(w: String):
	for c in inv._pouch:
		if not c.get("lex", false) and c["w"] == w:
			return c["r"]
	return null


## A press on a HUD button, as the mouse or a finger makes it (hud.gd _input).
func _hud_tap(r: Rect2) -> void:
	var hud = M._hud
	var at: Vector2 = (hud.position + r.get_center() * 2.0) / 2.0
	# (a finger's tap, as the phone sends it, through touch.gd: a mouse's click would put the phone's layout away)
	for down in [true, false]:
		var e := InputEventScreenTouch.new()
		e.index = 0
		e.position = at * 2.0
		e.pressed = down
		M.get_viewport().push_input(e, true)
		for i in 3:
			await M.get_tree().process_frame


## Frames until the gear screen has drawn its step.
func _settle() -> void:
	for i in 3:
		await M.get_tree().process_frame
	await _drawn()


## (without a screen nothing says that a frame is drawn; what is laid out, is)
func _drawn() -> void:
	if DisplayServer.get_name() == "headless":
		await M.get_tree().process_frame
	else:
		await RenderingServer.frame_post_draw


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	loot = M.loot
	inv = M._inv
	h.unhurt = true
	film = M._arg("burnfilm") == "1"
	var was: bool = Loot.BURN_TUT
	if film:
		DirAccess.make_dir_recursive_absolute(dir + "/film")
		Loot.BURN_TUT = true
		await _walk(true)
		Loot.BURN_TUT = was
		var out := []
		var code := OS.execute("ffmpeg", ["-y", "-loglevel", "error", "-framerate", "30", "-i", dir + "/film/%04d.jpg", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "22", "-movflags", "+faststart", dir + "/burn_tut.mp4"], out, true)
		print("BURNTUT film: %d frames, ffmpeg %d %s" % [frame, code, out])
		return

	# ===== OFF: the game as today =====
	Loot.BURN_TUT = false
	await _hero("warrior")
	var bag0: int = loot.bag.size()
	var prompt0: Array = M.town.prompt.duplicate()
	await _hand_in()
	await M._wait(4.5)
	var b: Dictionary = M.guide.banner(false)
	_line(prompt0 == ["E: Armourer", "task"] and loot.furnace == "done" and int(loot.words.get(loot.quest_text["word"], 0)) == 1 and loot.bag.size() == bag0 and _tutor() < 0 and loot.burn_tut == "" and not M.town.bt_waiting() and not _said(_inner(M.town.BT_SAY)) and str(b.get("text", "")) != Guide.BURN_TEXT and int(M.guide.point) != 4,
		"off: the armourer's reward as today: the prompt %s; his word %s given, the bag %d as it was %d, no plain weapon, nothing due ('%s'), no line of it, the banner '%s'" % [prompt0, str(loot.quest_text["word"]).to_upper(), loot.bag.size(), bag0, loot.burn_tut, b.get("text", "")])
	inv.toggle()
	await _settle()
	_line(_st().is_empty() and not inv._bt.box.has_area(), "off: the gear screen as today, no step, no box (%s)" % str(_st()))
	await _snap("o1_off_the_gear_screen_as_today")
	inv.toggle()
	# (a save that has it waiting, read with the switch off: nothing of it)
	loot.burn_tut = "due"
	_line(not loot.burn_tut_due() and str(M.guide.banner(false).get("text", "")) != Guide.BURN_TEXT, "off: a save with it waiting shows nothing of it")
	loot.burn_tut = ""

	# ===== ON =====
	Loot.BURN_TUT = true
	for c in CLASSES:
		await _given(c)
	await _walk(false)
	await _skips()
	await _cases()
	Loot.BURN_TUT = was
	if inv.visible:
		inv.toggle()
	print("BURNTUT: %d checks, %d wrong" % [n, bad.size()])
	for x in bad:
		print("  WRONG: %d" % x)


## The hand-in for class `c`: his word, and a plain weapon of his own kind that the word will burn onto.
func _given(c: String) -> void:
	await _hero(c)
	var bag0: int = loot.bag.size()
	var w: String = loot.quest_text["word"]
	await _hand_in()
	var ti := _tutor()
	var it = loot.bag[ti] if ti >= 0 else {}
	var kind := str(loot.own_kind())
	var ok_kind: bool = str(it.get("kind", "")) == kind or (c == "warrior" and str(it.get("slot", "")) == "mainhand")
	var burns: String = loot.burn_problem(w, ti) if ti >= 0 else "none"
	var opts: Array = loot.burn_options(w, it).map(func(o): return str(o.get("range", ""))) if ti >= 0 else []
	_line(loot.furnace == "done" and int(loot.words.get(w, 0)) == 1 and loot.bag.size() == bag0 + 1 and ti >= 0 and int(it["rarity"]) == 0 and int(it.get("affixes", 0)) == 0 and str(it["slot"]) == "mainhand" and ok_kind and burns == "" and loot.burn_tut == "due" and _said("You receive a plain %s." % str(it["name"]).to_upper()),
		"%s: the reward: %s given (%d); a plain %s (%s, white %s, level %s) in his bag; %s burns onto it ('%s'): %s; it waits ('%s')" % [c.to_upper(), w.to_upper(), int(loot.words.get(w, 0)), it.get("name", "-"), it.get("kind", "-"), int(it.get("rarity", -1)) == 0, it.get("ilvl", "-"), w.to_upper(), burns, opts, loot.burn_tut])
	# (the armourer's line on it once his reward's words have had their time, and then the banner)
	var waiting: bool = M.town.bt_waiting() and str(M.guide.banner(false).get("text", "")) != Guide.BURN_TEXT
	await M._w_until(func(): return M.town.bt_told, 8.0)
	await M._wait(0.3)
	var bb: Dictionary = M.guide.banner(false)
	_line(waiting and _said(_inner(M.town.BT_SAY)) and str(bb.get("text", "")) == Guide.BURN_TEXT and str(bb.get("skip", "")) == "burn" and int(M.guide.point) == 4,
		"%s step 1: the banner waits for the armourer's line (%s); he says \"%s\"; the banner '%s' / '%s', SKIP %s, the INVENTORY button pointed at %s" % [c.to_upper(), waiting, _inner(M.town.BT_SAY) if _said(_inner(M.town.BT_SAY)) else "-", bb.get("text", ""), bb.get("sub", ""), bb.get("skip", ""), int(M.guide.point) == 4])
	if c != "warrior":
		await _snap("c_%s_step1" % c)


## The Warrior through every step (`shots`: pictured; filming, every frame): nothing burned unless BURN IT is pressed.
func _walk(filming: bool) -> void:
	await _hero("warrior")
	var w: String = loot.quest_text["word"]
	await _hand_in()
	await _hold(0.4)
	await _snap("s0_the_armourer_rewards")
	if film:
		await _hold_until(func(): return M.town.bt_told, 8.0)
	else:
		await M._w_until(func(): return M.town.bt_told, 8.0)
	await _hold(1.6)
	var ti := _tutor()
	var piece: Dictionary = loot.bag[ti]
	var lines0: int = piece.get("imbues", []).size()
	await _snap("s1_open_the_inventory")
	# --- step 1: the INVENTORY button pressed (a finger's tap on it)
	await _hud_tap(M._hud._inv_button)
	await _settle()
	if not inv.visible:
		inv.toggle()
		await _settle()
	var st := _st()
	_line(inv.visible and inv._page == "gear" and st.get("step") == "word" and st.get("word") == w and st.get("where") == ti and inv._bt.box.has_area() and inv._bt.buttons.size() == 1 and inv._bt.buttons[0][1] == "bt_skip",
		"step 2: INVENTORY tapped: the gear screen open %s on %s; '%s' (%s pointed at); its box with SKIP %s" % [inv.visible, inv._page, st.get("line", ""), str(st.get("word", "")).to_upper(), inv._bt.buttons.map(func(x): return x[1])])
	await _hold(2.4)
	await _snap("s2_press_the_word")
	# --- step 2: the word pressed
	var tile = _tile_of(w)
	if tile != null:
		await _tap(tile)
	await _settle()
	st = _st()
	_line(inv._word == w and st.get("step") == "gear" and st.get("where") == ti and str(st.get("line", "")) == "NOW PRESS YOUR PLAIN %s." % str(piece["name"]).to_upper(),
		"step 3: %s pressed, in hand: '%s' (the plain weapon, bag %s, pointed at)" % [w.to_upper(), st.get("line", ""), str(st.get("where", ""))])
	await _hold(2.4)
	await _snap("s3_press_the_plain_weapon")
	# --- step 3: the plain weapon pressed: the question
	await _tap(inv._cell_rect(ti))
	await _settle()
	st = _st()
	var could: bool = inv._bt_could.has_area()
	_line(not inv._pending.is_empty() and inv._pending["where"] == ti and st.get("step") == "could" and could and inv._bt.buttons.map(func(x): return x[1]) == ["bt_next", "bt_skip"],
		"step 4: the plain weapon pressed: BURN IT asked; '%s'; what it could become pointed out %s; NEXT and SKIP" % [st.get("line", ""), could])
	_line(int(loot.words.get(w, 0)) == 1 and piece.get("imbues", []).size() == lines0 and int(piece["rarity"]) == 0, "step 4: nothing burned yet: %s still his (%d), the weapon as it was" % [w.to_upper(), int(loot.words.get(w, 0))])
	await _hold(3.0)
	await _snap("s4_what_it_could_become")
	# --- step 4: NEXT
	await _tap_button("bt_next")
	await _settle()
	st = _st()
	var yes_r := Rect2()
	for b in inv._card_buttons:
		if b[1] == "yes":
			yes_r = b[0]
	_line(st.get("step") == "burn" and yes_r.has_area() and inv._bt.buttons.map(func(x): return x[1]) == ["bt_end"] and not inv._pending.is_empty(),
		"step 5: NEXT pressed: '%s'; BURN IT pointed at %s; GOT IT alone" % [st.get("line", ""), yes_r.has_area()])
	_line(int(loot.words.get(w, 0)) == 1 and piece.get("imbues", []).size() == lines0, "step 5: nothing burned: BURN IT not pressed")
	await _hold(3.0)
	await _snap("s5_burn_it")
	# --- step 5: GOT IT: over; BURN IT not pressed, the question still there to press or not
	await _tap_button("bt_end")
	await _settle()
	_line(loot.burn_tut == "done" and _st().is_empty() and not inv._pending.is_empty() and int(loot.words.get(w, 0)) == 1 and piece.get("imbues", []).size() == lines0,
		"GOT IT pressed: over ('%s'), its box gone; the question still up, his to answer; nothing burned (%s x%d)" % [loot.burn_tut, w.to_upper(), int(loot.words.get(w, 0))])
	await _hold(1.6)
	await _snap("s6_over_his_choice")
	inv._press("no", null)
	await _hold(0.8)
	inv.toggle()
	await _hold(1.0)
	if filming:
		return
	# --- never again: the banner, the screen, the same hand-in again, the save read back
	var bb: Dictionary = M.guide.banner(false)
	inv.toggle()
	await _settle()
	var again := _st()
	inv.toggle()
	var bag1: int = loot.bag.size()
	loot.furnace = "out"
	await _hand_in()
	await M._wait(0.5)
	_line(str(bb.get("text", "")) != Guide.BURN_TEXT and again.is_empty() and loot.bag.size() == bag1 and loot.burn_tut == "done" and not M.town.bt_waiting(),
		"once only: no banner after ('%s'); the screen opened again, no step; the armourer's reward again gives no second weapon (bag %d)" % [bb.get("text", ""), loot.bag.size()])
	var run: Dictionary = Save.run_of(M)
	loot.burn_tut = ""
	Save.restore_run(M, run)
	var back: String = loot.burn_tut
	var kept: bool = _tutor() >= 0
	run["burnTut"] = "due"
	Save.restore_run(M, run)
	var due_back: bool = loot.burn_tut_due()
	run.erase("burnTut")
	Save.restore_run(M, run)
	_line(back == "done" and kept and due_back and loot.burn_tut == "", "the save: 'done' read back '%s', the plain weapon kept with its mark %s; 'due' read back waits %s; a save from before it ('%s')" % [back, kept, due_back, loot.burn_tut])
	loot.burn_tut = "done"


func _hold_until(cond: Callable, most: float) -> void:
	var t := 0.0
	while not cond.call() and t < most:
		await _hold(1.0 / 30.0)
		t += 1.0 / 30.0


## SKIP at each step: the banner's (a tap on it), and the box's at steps 2, 3 and 4; each ends it, nothing burned.
func _skips() -> void:
	var w := ""
	# --- step 1: the banner's SKIP
	await _hero("tinkerer")
	await _hand_in()
	await M._w_until(func(): return M.town.bt_told, 8.0)
	await M._wait(0.4)
	w = loot.quest_text["word"]
	var shown: bool = M._hud._skip_button.has_area()
	await _snap("k1_skip_on_the_banner")
	await _hud_tap(M._hud._skip_button)
	await M._wait(0.2)
	inv.toggle()
	await _settle()
	_line(shown and loot.burn_tut == "done" and str(M.guide.banner(false).get("text", "")) != Guide.BURN_TEXT and _st().is_empty() and int(loot.words.get(w, 0)) == 1,
		"SKIP on the banner (shown %s): over ('%s'); no banner; the gear screen with no step; %s unburned" % [shown, loot.burn_tut, w.to_upper()])
	inv.toggle()
	# --- steps 2, 3 and 4: the box's SKIP
	for k in [2, 3, 4]:
		await _hero("mage")
		await _hand_in()
		await M._w_until(func(): return M.town.bt_told, 8.0)
		w = loot.quest_text["word"]
		var ti := _tutor()
		inv.toggle()
		await _settle()
		if k >= 3:
			await _tap(_tile_of(w))
			await _settle()
		if k >= 4:
			await _tap(inv._cell_rect(ti))
			await _settle()
		var at := str(_st().get("step", ""))
		var pressed: bool = await _tap_button("bt_skip")
		await _settle()
		_line(at == ["word", "gear", "could"][k - 2] and pressed and loot.burn_tut == "done" and _st().is_empty() and int(loot.words.get(w, 0)) == 1 and loot.bag[ti].get("imbues", []).size() == 0,
			"SKIP at step %d ('%s'): over ('%s'), the box gone, nothing burned" % [k, at, loot.burn_tut])
		inv.toggle()
		await _settle()
		_line(str(M.guide.banner(false).get("text", "")) != Guide.BURN_TEXT, "after SKIP at step %d: no banner in town" % k)


## The other ways it goes: CANCEL before NEXT, the screen closed mid-way and at BURN IT, BURN IT pressed; never for the practice
## room, a test hero, an endless level.
func _cases() -> void:
	# --- CANCEL at step 4 (before NEXT): back to step 3, the word still in hand; closed at step 3: it waits, the banner again
	await _hero("warlock")
	await _hand_in()
	await M._w_until(func(): return M.town.bt_told, 8.0)
	var w: String = loot.quest_text["word"]
	var ti := _tutor()
	inv.toggle()
	await _settle()
	await _tap(_tile_of(w))
	await _settle()
	await _tap(inv._cell_rect(ti))
	await _settle()
	inv._press("no", null)
	await _settle()
	var back := str(_st().get("step", ""))
	inv.toggle()
	await M._wait(0.3)
	var b: Dictionary = M.guide.banner(false)
	_line(back == "gear" and loot.burn_tut == "due" and str(b.get("text", "")) == Guide.BURN_TEXT and int(loot.words.get(w, 0)) == 1,
		"CANCEL at step 4: back at step %s; the screen closed there: it waits ('%s'), the banner again '%s'; nothing burned" % [back, loot.burn_tut, b.get("text", "")])
	inv.toggle()
	await _settle()
	var re := str(_st().get("step", ""))
	_line(re == "word", "opened again: wherever the screen is, step '%s'" % re)
	# --- closed at step 5 without pressing anything: over
	await _tap(_tile_of(w))
	await _settle()
	await _tap(inv._cell_rect(ti))
	await _settle()
	await _tap_button("bt_next")
	await _settle()
	var five := str(_st().get("step", ""))
	inv.toggle()
	await _settle()
	_line(five == "burn" and loot.burn_tut == "done" and int(loot.words.get(w, 0)) == 1 and loot.bag[ti].get("imbues", []).size() == 0, "closed at step 5 (%s), BURN IT not pressed: over ('%s'), nothing burned" % [five, loot.burn_tut])
	# --- BURN IT pressed at step 5: burned, and over
	await _hero("ranger")
	await _hand_in()
	await M._w_until(func(): return M.town.bt_told, 8.0)
	w = loot.quest_text["word"]
	ti = _tutor()
	inv.toggle()
	await _settle()
	await _tap(_tile_of(w))
	await _settle()
	await _tap(inv._cell_rect(ti))
	await _settle()
	await _tap_button("bt_next")
	await _settle()
	var yes_r := Rect2()
	for bt in inv._card_buttons:
		if bt[1] == "yes":
			yes_r = bt[0]
	await _tap(yes_r)
	await _settle()
	await _settle()
	var it: Dictionary = loot.bag[ti]
	_line(int(loot.words.get(w, 0)) == 0 and it.get("imbues", []).size() == 1 and int(it["rarity"]) == 1 and loot.burn_tut == "done" and _st().is_empty(),
		"BURN IT pressed at step 5: %s burned into %s: %s; over ('%s')" % [w.to_upper(), it["name"], it["imbues"][0]["lines"] if it.get("imbues", []).size() > 0 else "-", loot.burn_tut])
	await _snap("x1_burned_by_his_own_press")
	inv.toggle()
	# --- no spare word that will burn: its line, GOT IT ends it
	await _hero("brawler")
	await _hand_in()
	await M._w_until(func(): return M.town.bt_told, 8.0)
	for k in loot.words.keys():
		loot.words[k] = 0
	inv.toggle()
	await _settle()
	var none := _st()
	await _snap("x2_no_word_to_burn")
	await _tap_button("bt_end")
	await _settle()
	_line(none.get("step") == "none" and loot.burn_tut == "done", "no spare word: '%s'; GOT IT: over ('%s')" % [none.get("line", ""), loot.burn_tut])
	inv.toggle()
	# --- never for the practice room, a test hero, an endless level
	loot.burn_tut = ""
	var starts0: bool = loot.burn_tut_starts()
	M.practice = true
	var pr: bool = loot.burn_tut_starts()
	M.practice = false
	M.trial = 1
	var tr: bool = loot.burn_tut_starts()
	M.trial = 0
	M.in_endless = true
	var en: bool = loot.burn_tut_starts()
	M.in_endless = false
	_line(starts0 and not pr and not tr and not en, "it begins for a hero of the story (%s); the practice room %s, a test hero %s, an endless level %s" % [starts0, pr, tr, en])
	loot.burn_tut = "done"
