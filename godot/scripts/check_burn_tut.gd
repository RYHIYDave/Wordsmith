## THE FIRST BURN, SHOWN AT THE ARMOURER (burn_lesson.gd): `--only=burntut --shots=<dir> --phone=1266x585 --touch=1 --part=...`, by touches as a phone sends them.
##   film: the whole of it as an unhurried finger does it, its touches seen (with `--write-movie`).
##   steps: a picture of each step.
##   walk: the whole of it with `--heroes=`, once burned and once kept.
##   more: NOT NOW three times; SKIP at every step; the app closed at every step and opened again; a full bag; many runes; a save from the middle of the old lesson; PROMPTS off.
##   screens: this screen (`--name=`): every step's plate whole, on nothing lit, nothing of its letters outside it.
## Last line: "BURNTUT <part>: N checks, M wrong".
extends RefCounted

const S := preload("res://scripts/slate.gd")
const Save := preload("res://scripts/save.gd")
const Words := preload("res://scripts/words.gd")

var M
var h
var loot
var inv
var B
var n := 0
var bad: Array = []
var dir := ""
var part := ""
var film := false
var _mark: Node2D
var _marks: Array = []


func _line(ok: bool, what: String) -> bool:
	n += 1
	if not ok:
		bad.append(n)
	print("BURNTUT %s %02d %s: %s" % [part, n, "OK" if ok else "WRONG", what])
	return ok


func _frames(k: int) -> void:
	for i in k:
		await M.get_tree().process_frame
		if M._touch.fake_now >= 0:
			M._touch.fake_now += 33


func _until(what: Callable, most := 200) -> bool:
	for i in most:
		if what.call():
			return true
		await _frames(1)
	return what.call()


func _finger(at: Vector2, down: bool) -> void:
	var e := InputEventScreenTouch.new()
	e.index = 0
	e.position = M.get_viewport().get_final_transform() * at
	e.pressed = down
	Input.parse_input_event(e)


func _tap(at: Vector2) -> void:
	_marks = [at, 0.0]
	_finger(at, true)
	await _frames(3)
	_finger(at, false)
	await _frames(2)


## A press on a HUD button, its place in the HUD's game pixels (check_portal_run.gd, too).
func _hud_tap(r: Rect2) -> void:
	await _tap(M._hud.position + r.get_center() * 2.0)


## (nothing is drawn but for the pictures; it needs --fixed-fps)
func _snap(name_: String) -> void:
	if DisplayServer.get_name() == "headless" or film:
		return
	RenderingServer.render_loop_enabled = true
	B.still = true
	await _frames(4)
	await RenderingServer.frame_post_draw
	B.still = false
	RenderingServer.render_loop_enabled = false
	var img: Image = M.get_viewport().get_texture().get_image()
	img.save_png("%s/%s.png" % [dir, name_])


func _forge() -> Vector2:
	var at = M._speech._where(M.town, "armourer")
	return at if at != null else Vector2(19.5, 7.5)


## Hero `c` home from level 3 in town, these runes in his bag (his first one in his first attack), beside the armourer.
func _home(c: String, words: Dictionary, bag := 2) -> void:
	if inv.visible:
		inv.toggle()
	M.set_class(c, true)
	Save.restore_run(M, {"cls": c, "level": 6, "way": 4, "cleared": 3, "depth": 4, "oneLife": true, "ring": true, "asked": true})
	h = M.hero
	M.one_told = true
	M.portal = {"level": 4, "card": "pinewood", "deck": ["ward"], "last": "yard", "talk": {"met": true, "trip": true, "wheel": true, "big": 4}}
	loot.word_tried = true
	loot.burn_tut = ""
	loot.offer = ""
	loot.points = 0
	M.talk_said = {}
	h.walked = 1000.0
	h.unhurt = true
	for w in loot.words.keys():
		loot.words[w] = 0
	for w in words:
		loot.words[w] = words[w]
	if h.loadout.fronts(0).is_empty() and h.loadout.behinds(0).is_empty():
		h.loadout.put(0, "front", loot.first_word())
	loot.bag = []
	for i in bag:
		loot.bag.append(loot._piece_of(3, i % 2))
	loot.derive()
	M._build("town", "start")
	M._arrived()
	await _frames(30)
	await _beside()


func _beside() -> void:
	h.world = M._spot_near(_forge(), 1.4, h.world)
	h._place()
	await _frames(20)


## The armourer used: the button at the foot.
func _use() -> void:
	await _frames(2)
	if M._hud._use_button.has_area():
		await _hud_tap(M._hud._use_button)
	else:
		Input.action_press("interact")
		await _frames(2)
		Input.action_release("interact")
	await _until(func(): return M.talk_up() or inv.visible, 40)
	await _frames(14)


func _choice(i: int) -> void:
	var P = M.talk
	await _tap(((P._on if i == 0 else P._skip) as Rect2).get_center() + P.position)
	await _frames(4)


func _plain() -> int:
	return B.weapon(loot)


## The step `k` asked for, its things drawn.
func _asked(k: int) -> bool:
	var there: bool = await _until(func(): return B.step == k and B.phase == "ask")
	await _frames(3)
	return there


func _do(what := "") -> void:
	var r: Rect2 = B.thing() if what == "" else B._button("no")
	await _tap(r.get_center() + B.position)


## From the armourer to step `k`.
func _to(k: int) -> bool:
	await _use()
	if not M.talk_up():
		return false
	await _choice(0)
	for i in range(1, k):
		if not await _asked(i):
			return false
		await _do()
	return await _asked(k)


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	loot = M.loot
	inv = M._inv
	B = M.burn_lesson
	part = M._arg("part") if M._arg("part") != "" else "walk"
	film = part == "film"
	M._touch.on = true
	M._touch.fake_now = 100000
	RenderingServer.render_loop_enabled = DisplayServer.get_name() == "headless" or film
	match part:
		"film":
			await _film()
		"steps":
			await _steps()
		"walk":
			for c in M._arg("heroes").split(",") if M._arg("heroes") != "" else ["warrior", "mage", "spellslinger"]:
				await _walk(c, false)
				await _walk(c, true)
		"more":
			await _more()
		"screens":
			await _screens()
	print("BURNTUT %s: %d checks, %d wrong%s" % [part, n, bad.size(), "" if bad.is_empty() else " " + str(bad)])


class _Marks extends Node2D:
	var c
	func _process(_dt: float) -> void:
		queue_redraw()
	func _draw() -> void:
		if c._marks.is_empty():
			return
		c._marks[1] = float(c._marks[1]) + 1.0 / 30.0
		var t: float = c._marks[1]
		if t > 0.5:
			return
		draw_circle(c._marks[0], 17.0, Color(1.0, 0.78, 0.55, 0.85 if t < 0.2 else 0.85 * (0.5 - t) / 0.3))
		draw_arc(c._marks[0], 17.0 + 60.0 * t, 0.0, TAU, 40, Color(1.0, 0.78, 0.55, 1.0 - t * 2.0), 4.0)


func _film() -> void:
	var layer := CanvasLayer.new()
	layer.layer = 90
	_mark = _Marks.new()
	_mark.c = self
	_mark.process_mode = Node.PROCESS_MODE_ALWAYS
	layer.add_child(_mark)
	M.add_child(layer)
	RenderingServer.render_loop_enabled = false
	await _home("warrior", {"heavy": 2, "swift": 1, "leech": 1})
	await _until(func(): return M._speech.talk_line.is_empty(), 300)
	RenderingServer.render_loop_enabled = true
	print("BURNTUT film starts at frame %d" % Engine.get_process_frames())
	await _frames(45)
	await _hud_tap(M._hud._use_button)
	await _frames(170)
	await _choice(0)
	for q in [[1, 60], [2, 65], [3, 65], [4, 120], [5, 90], [6, 150]]:
		await _asked(q[0])
		await _frames(q[1])
		await _do()
	await _frames(60)
	_line(B.step == 0 and loot.burn_tut == "done", "the film is through")


func _steps() -> void:
	await _home(M._arg("cls") if M._arg("cls") != "" else "warrior", {"heavy": 2, "swift": 1, "leech": 1})
	await _snap("0_mark")
	await _use()
	await _snap("0_he_asks")
	await _choice(0)
	await _frames(12)
	await _snap("0_handed_over")
	for k in range(1, 7):
		_line(await _asked(k), "step %d: %s" % [k, B.line()])
		B.ring_t = 0.72 * B.Light.ROUND
		await _snap("%d" % k)
		await _do()
		if k == 5:
			await _until(func(): return B.step == 6)
			await _frames(16)
			await _snap("5_goes_in")
	await _frames(10)
	await _snap("7_after")
	# (kept)
	await _home(M._arg("cls") if M._arg("cls") != "" else "warrior", {"heavy": 2, "swift": 1, "leech": 1})
	_line(await _to(5), "again, to step 5")
	await _do("no")
	await _asked(6)
	B.ring_t = 0.46 * B.Light.ROUND
	await _snap("6_kept")


func _vague(l: String) -> bool:
	var u := " " + l.to_upper().replace(".", " ").replace(",", " ") + " "
	for ok in [" THESE MODIFIERS ", " THIS MODIFIER "]:
		u = u.replace(ok, " ")
	return [" IT ", " THIS ", " THESE ", " THAT ONE ", " GONE ", " USED UP ", " WORD "].any(func(w): return u.contains(w))


func _walk(c: String, keep: bool) -> void:
	await _home(c, {"heavy": 2, "swift": 1, "leech": 1})
	var had: int = loot.bag.size()
	var w0: int = loot.spare()
	_line(M.quest610.givers().has("armourer") and M.town.prompt[1] == "firstburn", "%s: the armourer has a mark over him (%s)" % [c, M.town.prompt])
	await _use()
	if not _line(M.talk_up() and M.talk.choices == ["SHOW ME", "NOT NOW"] and loot.bag.size() == had, "%s: he asks: %s" % [c, M.talk.lines if M.talk_up() else "-"]):
		return
	await _tap(Vector2(300, 100))
	await _frames(6)
	_line(M.talk_up(), "%s: a touch beside his buttons: he still asks" % c)
	await _choice(0)
	var i := _plain()
	_line(i >= 0 and loot.bag.size() == had + 1 and loot.burn_tut == "due" and M.get_tree().paused, "%s: SHOW ME: %s his, the game held" % [c, loot.bag[i]["name"] if i >= 0 else "nothing"])
	var it: Dictionary = loot.bag[i]
	var lines: Array = []
	for k in range(1, 7):
		if not _line(await _asked(k), "%s: step %d comes: \"%s\"%s" % [c, k, B.line(), " (after KEEP RUNE)" if keep and k == 6 else ""]):
			return
		lines.append(B.line())
		lines.append(B.tells())
		# (a touch elsewhere)
		await _tap(Vector2(12, M.get_viewport().get_visible_rect().size.y - 12))
		if B.step != k or B.phase != "ask" or B._flare <= 0.0:
			_line(false, "%s: step %d, a touch elsewhere: step %d, %s, flare %.2f" % [c, k, B.step, B.phase, B._flare])
		if k == 5:
			_line(loot.spare() == w0 and it.get("imbues", []).is_empty() and loot.burn_tut == "due", "%s: nothing burned yet" % c)
		if k == 6:
			if keep:
				_line(loot.spare() == w0 and it.get("imbues", []).is_empty() and loot.burn_tut == "done", "%s: kept: %d runes as before, the weapon plain, the lesson over" % [c, loot.spare()])
			else:
				_line(loot.spare() == w0 - 1 and it["imbues"].size() == 1 and not B._nums.is_empty(), "%s: burned: %s became %s; in the hand %s" % [c, it["imbues"][0]["word"], B._new, B._nums])
		await _do("no" if keep and k == 5 else "")
	await _frames(20)
	var vague: Array = lines.filter(func(l): return _vague(str(l)))
	_line(vague.is_empty(), "%s: every line names its thing: no \"it\", \"this\", \"these\" alone, no \"gone\", \"used up\" or \"word\"%s" % [c, "" if vague.is_empty() else ": %s" % [vague]])
	_line(B.step == 0 and not inv.visible and not M.get_tree().paused and M.is_home(M.place) and loot.bag.size() == had + 1 and M.talk_said.has(B.DONE), "%s: DONE: in town, nothing open, the game going on" % c)
	await _beside()
	_line(not M.quest610.givers().has("armourer") and M.town.prompt[1] == "armourer", "%s: his mark is gone" % c)
	await _use()
	_line(inv.visible and inv.shop == "armourer", "%s: used again: his shop" % c)
	inv.toggle()
	await _frames(4)


## The app closed and opened again: the save written and read as the game does.
func _again() -> void:
	Save.write(M)
	var f: Dictionary = Save.read()
	if B.step != 0:
		B.step = 0
		B.phase = ""
		B.visible = false
	if M.talk_up():
		M.talk.chosen = Callable()
		M.talk.close()
	if inv.visible:
		inv.toggle()
	M.get_tree().paused = false
	M.talk_said = {}
	loot.burn_tut = ""
	M.set_class(str(f["run"]["cls"]), true)
	Save.restore_meta(M, f["meta"])
	Save.restore_run(M, f["run"])
	h = M.hero
	h.unhurt = true
	M._build("town", "start")
	M._arrived()
	await _frames(30)
	await _beside()


func _more() -> void:
	const R := {"heavy": 2, "swift": 1, "leech": 1}
	if M._arg("just") == "pad":
		await _pad(R)
		return
	# NOT NOW, three times
	await _home("warrior", R)
	for k in 3:
		await _use()
		var asks: bool = M.talk_up()
		await _choice(1)
		await _frames(6)
		var shop: bool = inv.visible and inv.shop == "armourer"
		if inv.visible:
			inv.toggle()
		await _frames(4)
		await _beside()
		var gone: bool = not loot.burn_tut_offered() and M.town.prompt[1] == "armourer"
		loot.cleared += 1
		await _frames(4)
		_line(asks and shop and gone and _plain() < 0 and loot.burn_tut_offered() == (k < 2), "NOT NOW, time %d: his shop at once (%s), no mark on this level (%s); the next level won: he %s" % [k + 1, shop, gone, "asks again" if k < 2 else "asks no more"])
	Save.write(M)
	_line((Save.read()["meta"]["townTalk"] as Dictionary).has("burn_no"), "and it is kept")
	# SKIP at every step
	for k in range(1, 6):
		await _home("warrior", R)
		var there: bool = await _to(k)
		await _tap(B.skip_r.get_center() + B.position)
		await _frames(6)
		_line(there and B.step == 0 and not inv.visible and not M.get_tree().paused and loot.burn_tut == "done" and loot.spare() == 4 and _plain() >= 0 and not loot.burn_tut_offered(), "SKIP at step %d: over, nothing open, nothing burned, the weapon his" % k)
	# THE APP CLOSED AT EVERY STEP
	for k in range(1, 7):
		await _home("warrior", R)
		var there: bool = await _to(k)
		var bag: int = loot.bag.size()
		var runes: int = loot.spare()
		await _again()
		if k == 6:
			_line(there and loot.burn_tut == "done" and not loot.burn_tut_offered() and loot.bag.size() == bag and loot.spare() == runes and runes == 3, "closed at step 6: burned once, not asked again")
			continue
		var asks: bool = loot.burn_tut_offered()
		var to_end: bool = await _to(5)
		_line(there and asks and to_end and loot.bag.size() == bag and loot.spare() == runes, "closed at step %d: he asks again; no second weapon (%d things, %d), no rune lost (%d)" % [k, bag, loot.bag.size(), loot.spare()])
		B.touch("skip")
		await _frames(4)
	# A FULL BAG
	await _home("warrior", R, loot.BAG)
	await _use()
	_line(M.talk_up() and M.talk.choices == ["OPEN SHOP"], "a full bag: %s" % [M.talk.lines if M.talk_up() else "-"])
	await _choice(0)
	await _frames(6)
	_line(inv.visible and inv.shop == "armourer" and loot.bag.size() == loot.BAG and loot.burn_tut == "", "his shop; nothing given, nothing lost")
	loot.sell(0)
	inv.toggle()
	await _beside()
	_line(await _to(3), "one thing sold: he shows it (%d things)" % loot.bag.size())
	B.touch("skip")
	# MANY RUNES
	var many := {}
	for w in ["power", "poison", "frost", "fire", "lightning", "swift", "twin", "leech", "volatile", "precise", "frenzied", "guarding", "lasting", "pulling", "reaping"]:
		many[w] = 1
	many["reaping"] = 2
	many["eruption"] = 3
	many["fire2"] = 2
	await _home("warrior", many)
	var ok: bool = await _to(2)
	var r: Rect2 = B.thing()
	_line(ok and B.word == "reaping" and r.has_area(), "many runes: the one he has twice, %s, seen at %s; not the meld he has three of" % [B.word, r])
	await _do()
	_line(await _asked(3) and inv._word == "reaping", "and it is taken in hand")
	B.touch("skip")
	await _home("warrior", {"power": 5, "eruption": 2, "splitting": 1})
	_line(not loot.burn_tut_offered() and not M.quest610.givers().has("armourer"), "only his own rune, melds and Splitting: he does not ask")
	# A SAVE FROM THE MIDDLE OF THE OLD LESSON
	await _home("warrior", R)
	loot.burn_tut = "due"
	var it: Dictionary = loot.burn_tut_piece()
	loot.bag.append(it)
	await _again()
	var had: int = loot.bag.size()
	_line(loot.burn_tut_offered() and not B.up() and not inv.visible, "a save from the middle of the old one: his mark, nothing by itself")
	_line(await _to(5) and loot.bag.size() == had, "and he shows it with the weapon already given")
	B.touch("skip")
	# KEYS, A CONTROLLER
	await _home("warrior", R)
	M._touch.on = false
	Input.action_press("interact")
	await _frames(2)
	Input.action_release("interact")
	await _until(func(): return M.talk_up(), 40)
	await _frames(14)
	for i in 6:
		if i > 0:
			await _asked(i)
		await _frames(6)
		Input.action_press("interact")
		await _frames(2)
		Input.action_release("interact")
		if i == 4:
			break
	var five: bool = await _asked(5)
	await _frames(6)
	Input.action_press("pause")
	await _frames(2)
	Input.action_release("pause")
	var six: bool = await _asked(6)
	_line(five and six and B.kept and loot.spare() == 4 and M._mini.open == "", "with keys: E through to step 5, Esc there keeps the rune, no pause panel")
	B.touch("done")
	await _frames(20)
	await _pad(R)
	# WHO HAS HAD THE OLD LESSON, his weapon of then in the bag with a rune in it, or plain: asked once more
	for burned in [true, false]:
		await _home("warrior", R)
		var old: Dictionary = loot.burn_tut_piece()
		loot.bag.append(old)
		if burned:
			loot.burn("leech", loot.bag.size() - 1)
		loot.burn_tut = "done"
		M.talk_said["burned"] = [1]
		await _again()
		var asked: bool = loot.burn_tut_offered() and loot.burn_tut == "done"
		var things: int = loot.bag.size()
		var through: bool = await _to(5)
		await _do()
		await _asked(6)
		var mine: Dictionary = B._mine
		var good: bool = mine["imbues"].size() == 1 and str(mine["imbues"][0]["word"]) == "heavy" and loot.bag.size() == things + (1 if burned else 0)
		await _do()
		await _frames(20)
		await _again()
		_line(asked and through and good and not loot.burn_tut_offered(), "the old lesson had, its weapon %s: he asks once more (%s), a rune goes into %s; after that, opened anew, never again" % ["burned" if burned else "plain", asked, "a new plain one" if burned else "that one"])
	# PROMPTS OFF
	await _home("warrior", R)
	loot.taught = true
	_line(await _to(5), "PROMPTS off: asked for, it is shown")
	B.touch("skip")
	await _frames(4)


func _pad(R: Dictionary) -> void:
	await _home("warrior", R)
	M._touch.on = true
	var two: bool = await _to(2)
	M._pad.fake = {"axes": [0, 0, 0, 0, 0, 0], "buttons": ["A"]}
	await _frames(3)
	M._pad.fake = {"axes": [0, 0, 0, 0, 0, 0], "buttons": []}
	var three: bool = await _asked(3)
	M._pad.fake = {"axes": [0, 0, 0, 0, 0, 0], "buttons": ["B"]}
	await _frames(3)
	_line(two and three and B.step == 0 and not inv.visible, "with a controller: A goes on, B is SKIP (step 2 %s, 3 %s, then %d, bag %s, pad %s)" % [two, three, B.step, inv.visible, M.pad_live])
	M._pad.fake = null
	M._touch.on = true
	await _frames(4)


func _screens() -> void:
	var name_: String = M._arg("name")
	var told: Array = []
	S.ear = func(kind, ci, r, s, _n, _al, _c, _sh): if ci == B and kind == "text": told.append([r, s])
	for c in ["cannoneer", "mage"]:
		await _home(c, {"plundering": 1, "frenzied": 2, "heavy": 1})
		if not _line(await _to(1), "%s, %s: it begins" % [name_, c]):
			continue
		for k in range(1, 7):
			if not await _asked(k):
				_line(false, "%s, %s: step %d does not come" % [name_, c, k])
				break
			told.clear()
			await _frames(2)
			var safe := Rect2(Vector2.ZERO, B.size)
			var box: Rect2 = B.plate if k < 6 else B.panel_r
			var out: Array = told.filter(func(q): return not box.grow(1.0).encloses(q[0]) and not (B.skip_r as Rect2).grow(1.0).encloses(q[0]))
			var over: Array = []
			for i in told.size():
				for j in range(i + 1, told.size()):
					if told[i][1] != told[j][1] and (told[i][0] as Rect2).intersects(told[j][0]):
						over.append([told[i][1], told[j][1]])
			var lit: Array = B.holes().filter(func(x): return x.intersects(box))
			var far := 0.0
			if k < 6:
				var near: Rect2 = B.holes()[0]
				for x in B.holes():
					near = near.merge(x)
				far = maxf(maxf(near.position.x - box.end.x, box.position.x - near.end.x), maxf(near.position.y - box.end.y, box.position.y - near.end.y))
			_line(box.has_area() and safe.encloses(box) and out.is_empty() and over.is_empty() and lit.is_empty() and safe.encloses(B.thing()) and far < 90.0,
				"%s, %s, step %d: \"%s\" on %s, %d dots from its thing %s%s" % [name_, c, k, B.line(), box, far, B.thing(), "" if out.is_empty() and over.is_empty() and lit.is_empty() else "; outside %s, over one another %s, on what is lit %s" % [out, over, lit]])
			B.ring_t = 0.72 * B.Light.ROUND
			await _snap("%s_%s_%d" % [name_, c, k])
			await _do()
		await _frames(6)
	S.ear = Callable()
