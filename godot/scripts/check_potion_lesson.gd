## HURT, THE GAME STOPS AND SHOWS THE POTION (potion_lesson.gd): `--only=potionlesson --potionlesson=1 --shots=<dir> --phone=1266x585 --touch=1 --part=...`, by touches as a phone sends them.
##   picture: the moment it stops, in a crowd's fight on level 1; and the finger's half of the round, and the globe filling.
##   play: two thumbs down as the blow falls, ten seconds of nothing, touches beside it, the potion, the second after; then never again; the waits; keys and a controller.
##   hands: every hero's hold and swipe and hold under way as it stops: nothing of his fires afterwards.
##   again: the game opened anew (after `play`, the same user folder): it has been told.
##   screens: this screen, the sides as ever, swapped, and with one hand: the ring on the potion, the line whole beside it.
## Last line: "POTION <part>: N checks, M wrong".
extends RefCounted

const S := preload("res://scripts/slate.gd")
const Save := preload("res://scripts/save.gd")

var M
var h
var P
var dir := ""
var part := ""
var n := 0
var bad: Array = []


func _line(ok: bool, what: String) -> bool:
	n += 1
	if not ok:
		bad.append(n)
	print("POTION %s %02d %s: %s" % [part, n, "OK" if ok else "WRONG", what])
	# (`--stop=1`: the first wrong one ends it, with what is up)
	if not ok and M._arg("stop") == "1":
		print("POTION stopped: held %s, pause panel '%s', bag %s, lesson '%s', touches %s, stick %s, aim %s" % [M.get_tree().paused, M._mini.open, M._inv.visible, P.state, M._touch._ui, M._touch.stick, M._touch.aim])
		M.get_tree().quit()
	return ok


func _frames(k: int) -> void:
	for i in k:
		await M.get_tree().process_frame
		# (the fingers' own clock goes with the game's, however fast this runs)
		M._touch.fake_now += 33


func _finger(at: Vector2, kind: String, id := 0) -> void:
	var e: InputEvent = InputEventScreenDrag.new() if kind == "drag" else InputEventScreenTouch.new()
	e.index = id
	e.position = M.get_viewport().get_final_transform() * at
	if kind != "drag":
		e.pressed = kind == "down"
	Input.parse_input_event(e)


func _tap(at: Vector2, id := 0) -> void:
	_finger(at, "down", id)
	await _frames(3)
	_finger(at, "up", id)
	await _frames(2)


func _key(k: Key) -> void:
	for d in [true, false]:
		var e := InputEventKey.new()
		e.keycode = k
		e.physical_keycode = k
		e.pressed = d
		Input.parse_input_event(e)
		await _frames(2)


func _view() -> Vector2:
	return M.get_viewport().get_visible_rect().size


func _potion() -> Vector2:
	return M._hud._anew.potion_at().get_center() + M._hud.position


## (nothing is drawn but for the pictures: a machine without a graphics card draws a frame in a third of a second. It needs --fixed-fps.)
func _snap(name: String) -> void:
	if DisplayServer.get_name() == "headless":
		return
	RenderingServer.render_loop_enabled = true
	P.still = true
	await _frames(4)
	await RenderingServer.frame_post_draw
	P.still = false
	RenderingServer.render_loop_enabled = false
	var img: Image = M.get_viewport().get_texture().get_image()
	img.resize(img.get_width() * 2, img.get_height() * 2, Image.INTERPOLATE_NEAREST)
	# (the phone's own size: the few rows the game does not fill are black there too)
	var win: Vector2i = M.get_tree().root.size
	if win.x == img.get_width() and win.y > img.get_height() and win.y - img.get_height() < 4:
		var whole := Image.create(win.x, win.y, false, img.get_format())
		whole.fill(Color.BLACK)
		whole.blit_rect(img, Rect2i(Vector2i.ZERO, img.get_size()), Vector2i.ZERO)
		img = whole
	img.save_png("%s/%s.png" % [dir, name])


## A hero of his own on level 1, in an open place, nobody there but whom the check calls.
func _ready_on(cls: String, level := 2) -> void:
	M.set_class(cls, true)
	h = M.hero
	var r: Dictionary = M.trial_run(cls, level)
	r["asked"] = true
	Save.restore_run(M, r)
	h.walked = 1000.0
	M.one_told = true
	M._build("floor1", "start")
	M._arrived()
	await _frames(10)
	h = M.hero
	var H = M._monsters.horde
	for m in M._monsters.list.duplicate():
		if not m.boss:
			M._monsters.take_off(m)
	for c in H.crowds:
		c["state"] = "done"
	if not H.crowds.is_empty():
		h.world = H.crowds[0]["at"]
		h._place()
	M.loot.derive()
	await _frames(150)
	_line(M._mini.open == "", "nothing up as it begins (%s)" % M._mini.open)
	_whole()
	print("POTION ready: %s, in play %s: held %s, title %s, cards %s, going %s, trial %s, practice %s, boss %s, mini '%s', inv %s, ahead %s, walk %s, card %s, talk %s" % [cls, M._touch._playing(), M.get_tree().paused,
		M._title != null, M._cards != null, M._going, M.trial, M.practice, M.boss_fight != null, M._mini.open, M._inv.visible, M.ahead != null and M.ahead.going, h.scene_pace, M._hud.card, M._speech.talk_line])


func _whole() -> void:
	h.unhurt = false
	h.life = h.max_life
	h.barrier = 0.0
	h.max_barrier = 0.0
	h.scene_after = 0.0
	h._invuln = 0.0
	M.loot.potions = 3


func _ring(many: int, lo := 0.9, hi := 1.8) -> Array:
	var out: Array = []
	var H = M._monsters.horde
	var k := 0
	while out.size() < many and k < 600:
		k += 1
		var p: Vector2 = h.world + Vector2.from_angle(k * 2.39996) * lerpf(lo, hi, float(k % 10) / 10.0)
		if M._monsters.clear(p.x, p.y, 0.25):
			var m = H.one(H.FOLK[1], p, {})
			if m != null:
				out.append(m)
	return out


func _wipe() -> void:
	for m in M._monsters.list.duplicate():
		if not m.boss:
			M._monsters.take_off(m)


## His life just over the half, and one blow more. Whether the lesson was up at once: not one frame between.
func _blow() -> bool:
	h.life = h.max_life * 0.55
	h._invuln = 0.0
	h.scene_after = 0.0
	await _frames(2)
	h.hurt(h.max_life * 0.12, true)
	if h.life >= h.max_life * 0.5:
		_line(false, "the check's own blow did not reach him: life %d of %d" % [h.life, h.max_life])
	await _frames(1)
	return P.up()


## Off again, as if never seen.
func _forget() -> void:
	if P.up():
		P._end()
	M.potion_told = false
	_whole()
	await _frames(3)


func _all_still() -> Array:
	var out: Array = [h.world, h.life, h.mana, h._clock, h._act, h.uses.duplicate(), M.loot.potions]
	for m in M._monsters.list:
		if is_instance_valid(m):
			out.append([m.world, m.life, m.state, m.position])
	for s in M._monsters._arrows:
		out.append(str(s.get("left")))
	return out


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	P = M.potion_lesson
	dir = d
	part = M._arg("part") if M._arg("part") != "" else "play"
	M._touch.on = true
	M._touch.fake_now = 100000
	RenderingServer.render_loop_enabled = DisplayServer.get_name() == "headless"
	match part:
		"picture":
			await _picture()
		"play":
			await _play()
		"hands":
			await _hands()
		"again":
			await _again()
		"screens":
			await _screens()
	print("POTION %s: %d checks, %d wrong%s" % [part, n, bad.size(), "" if bad.is_empty() else " " + str(bad)])


func _picture() -> void:
	await _ready_on(M._arg("cls") if M._arg("cls") != "" else "warrior")
	M.potion_told = false
	var H = M._monsters.horde
	var c: Dictionary = H.crowds[0]
	c["state"] = "wait"
	H._figure(c["kind"])
	h.life = h.max_life
	h.unhurt = false
	var V := _view()
	# (a thumb on the stick, the other striking, till a blow of theirs takes him under the half: he is let live till there is a crowd)
	_finger(V * Vector2(0.2, 0.62), "down", 0)
	var k := 0
	var thick := false
	while not P.up() and k < 1500:
		k += 1
		var near: int = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and m.world.distance_to(h.world) < 2.6).size()
		if not thick:
			h.life = h.max_life
			thick = near >= 9
			if thick:
				h.life = h.max_life * 0.53
		if k % 14 == 0 and near >= 3 and not thick:
			_finger(V * Vector2(0.75, 0.62), "down", 1)
		elif k % 14 == 3:
			_finger(V * Vector2(0.75, 0.62), "up", 1)
		await _frames(1)
	_line(P.up(), "a crowd's own blow stops it: life %d of %d, %d round him" % [h.life, h.max_life, M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and m.world.distance_to(h.world) < 3.5).size()])
	for q in [["the_moment", 0.46], ["the_ring_comes", 0.16], ["the_finger", 0.72]]:
		while P.t < 0.3:
			await _frames(1)
		P.ring_t = float(q[1]) * P.Light.ROUND
		await _snap(q[0])
	await _tap(_potion())
	await _frames(2)
	await _snap("it_fills")
	await _frames(30)
	await _snap("on_it_goes")


func _play() -> void:
	await _ready_on("warrior", 4)
	M.potion_told = false
	var V := _view()
	var them := _ring(10)
	await _frames(20)
	# TWO THUMBS DOWN AS THE BLOW FALLS
	h.unhurt = true
	_finger(V * Vector2(0.2, 0.62), "down", 0)
	await _frames(2)
	_finger(V * Vector2(0.2, 0.62) + Vector2(-20, 10), "drag", 0)
	_finger(V * Vector2(0.75, 0.62), "down", 1)
	await _frames(14)
	_line(M._touch.stick["active"] and M._touch.aim["held"] and Input.is_action_pressed("whirl"), "a thumb on the stick, one holding an attack")
	h.unhurt = false
	_line(await _blow(), "the blow leaves %d of %d: it stops in the same frame" % [h.life, h.max_life])
	_line(M.get_tree().paused and not M._touch.stick["active"] and not M._touch.aim["active"] and h.auto_dir == Vector2.ZERO and h.touch_aim.is_empty()
		and ["attack", "whirl", "lunge"].all(func(a): return not Input.is_action_pressed(a)), "both thumbs let go")
	var was := _all_still()
	for i in 10:
		_finger(V * Vector2(0.2, 0.62) + Vector2(-20 + i * 3, 10), "drag", 0)
		_finger(V * Vector2(0.75, 0.62) + Vector2(i * 12, 0), "drag", 1)
		await _frames(1)
	_finger(V * Vector2(0.75, 0.62) + Vector2(120, 0), "up", 1)
	await _frames(290)
	_line(_all_still() == was and P.state == "ask", "ten seconds, %d monsters round him: nothing has moved, life %d, still asking" % [them.size(), h.life])
	# TOUCHES BESIDE IT, and what else could answer
	var pack: Vector2 = M._hud._inv_button.get_center() * 2.0 + M._hud.position
	var pause: Vector2 = M._mini._pause_spot(floorf(M._mini.size.x / 2.0)).get_center() * 2.0 + M._mini.position
	for q in [["the middle", V * 0.5], ["the pause button", pause], ["the pack's far corner", pack + Vector2(-20, 40)], ["just past a thumb's width", _potion() + Vector2(S.TALL / 2.0 + S.THUMB / 2.0 + 6.0, 0)]]:
		await _tap(q[1], 2)
		_line(P.state == "ask" and M._mini.open == "" and not M._inv.visible and M.loot.potions == 3 and P._flare > 0.0, "a touch on %s: only the ring flares" % q[0])
	for k in [KEY_ESCAPE, KEY_I, KEY_M]:
		await _key(k)
	_line(P.state == "ask" and M._mini.open == "" and not M._inv.visible and not M._mini.plain.large and M.get_tree().paused, "Esc, I and M open nothing")
	_line(_all_still() == was, "and nothing has moved")
	# THE POTION, a blow of every one of them on its way
	var life: float = h.life
	var uses: Array = h.uses.duplicate()
	var at: Vector2 = h.world
	_finger(_potion() + Vector2(S.TALL / 2.0 + 24.0, 10), "down", 3)
	await _frames(2)
	_line(P.state == "thin" and M.loot.potions == 2 and h.life > life + h.max_life * 0.3 and M.potion_told, "a touch a thumb's edge off the potion: one less (%d), life %d to %d" % [M.loot.potions, life, h.life])
	_finger(_potion(), "up", 3)
	var frames := 0
	while P.up() and frames < 60:
		await _frames(1)
		frames += 1
	_line(not M.get_tree().paused and frames >= 11 and frames <= 17 and M._hud.modulate.a == 1.0 and M._mini.modulate.a == 1.0, "on it goes after %.2f s, the HUD back" % ((frames + 2) / 30.0))
	var full: float = h.life
	var least: float = full
	var swung := 0
	for i in 27:
		if i % 6 == 0:
			h.hurt(h.max_life * 0.2, true)
		await _frames(1)
		least = minf(least, h.life)
		swung = maxi(swung, M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and str(m.state) in ["windup", "strike", "attack"]).size())
	_line(least >= full - 0.01, "the second after: five blows and the crowd's own (%d of them swinging): no life lost" % swung)
	_line(h.uses == uses and h.world.distance_to(at) < 0.05, "nothing of his fired, he has not walked (%.2f tiles): the first thumb lies there still" % h.world.distance_to(at))
	_finger(V * Vector2(0.2, 0.62), "up", 0)
	await _frames(2)
	_finger(V * Vector2(0.2, 0.62), "down", 0)
	await _frames(1)
	_finger(V * Vector2(0.2, 0.62) + Vector2(-30, 10), "drag", 0)
	h.unhurt = true
	await _frames(20)
	_line(h.world.distance_to(at) > 0.2, "put down anew the thumb walks him: %.1f tiles" % h.world.distance_to(at))
	_finger(V * Vector2(0.2, 0.62), "up", 0)
	h.unhurt = false
	await _frames(20)
	life = h.life
	h.hurt(5.0, true)
	_line(h.life < life, "and a blow hurts him again")
	# NEVER AGAIN
	_wipe()
	_whole()
	_line(not await _blow(), "a second time under the half: nothing")
	_line(Save.write(M), "the game saved")
	await _ready_on("mage", 4)
	_line(M.potion_told and not await _blow(), "another hero: nothing")
	# A THUMB PUT DOWN WHILE THE DARK THINS
	await _forget()
	_line(await _blow(), "(as if new: it comes)")
	await _tap(_potion())
	_finger(V * Vector2(0.2, 0.62), "down", 0)
	_finger(V * Vector2(0.2, 0.62) + Vector2(-30, 10), "drag", 0)
	at = h.world
	await _frames(30)
	_line(h.world.distance_to(at) > 0.2, "a thumb put down while the dark thins walks him as it goes on: %.1f tiles" % h.world.distance_to(at))
	_finger(V * Vector2(0.2, 0.62), "up", 0)
	await _waits()
	# KEYS, A CONTROLLER
	await _forget()
	M._touch.on = false
	await _blow()
	_line(P.up() and P.says() == "PRESS Q TO HEAL", "with keys: %s" % P.says())
	await _snap("keys")
	var e := InputEventKey.new()
	e.keycode = KEY_Q
	e.physical_keycode = KEY_Q
	e.pressed = true
	Input.parse_input_event(e)
	await _frames(20)
	_line(not P.up() and M.loot.potions == 2, "Q kept down: one potion drunk, not two (%d left)" % M.loot.potions)
	e = e.duplicate()
	e.pressed = false
	Input.parse_input_event(e)
	await _forget()
	M._pad.fake = {"axes": [0.9, 0, 0, 0, 0, 0], "buttons": ["RT"]}
	await _frames(3)
	await _blow()
	_line(P.up() and P.says() == "PRESS X TO HEAL", "with a controller: %s" % P.says())
	M._pad.fake = {"axes": [0, 0, 0, 0, 0, 0], "buttons": ["A", "START"]}
	await _frames(4)
	_line(P.state == "ask" and M._mini.open == "", "A and START: nothing")
	M._pad.fake = {"axes": [0, 0, 0, 0, 0, 0], "buttons": ["X"]}
	await _frames(20)
	_line(not P.up() and M.loot.potions == 2, "X: one potion drunk (%d left)" % M.loot.potions)
	M._pad.fake = null
	M._touch.on = true


## WHAT IT WAITS FOR, each once: hurt under the half then, nothing; the thing over, still nothing; the next blow brings it.
func _waits() -> void:
	var lower := func() -> void: h.life = h.max_life * 0.4
	var cases := [
		["a scene holds him", func(): h.scene_on = true, func(): h.scene_on = false],
		["a boss's name on the screen", func(): M._hud.card = {"title": "", "name": "X", "t": 0.0, "secs": 99.0}, func(): M._hud.card = {}],
		["a boss's end", func():
				M._speech._end_t = 9.0
				M._speech._end_at = str(M.place), func(): M._speech._end_t = 0.0],
		["the pause panel", func(): M._mini.show_panel("pause"), func(): M._mini.show_panel("")],
		["the bag", func(): M._inv.toggle(), func(): M._inv.toggle()],
		["a talk's box", func(): M._hud.words = "X", func(): M._hud.words = ""],
		["no potion", func(): M.loot.potions = 0, func(): M.loot.potions = 2],
		["a test hero", func(): M.trial = 1, func(): M.trial = 0],
		["the practice room", func(): M.practice = true, func(): M.practice = false]]
	for c in cases:
		await _forget()
		h.life = h.max_life * 0.55
		await _frames(2)
		c[1].call()
		await _frames(1)
		lower.call()
		await _frames(4)
		var held: bool = not P.up()
		c[2].call()
		await _frames(6)
		var quiet: bool = not P.up()
		h.scene_after = 0.0
		h.hurt(h.max_life * 0.05, true)
		await _frames(1)
		_line(held and quiet and P.up(), "%s: it waits (%s), does not come by itself (%s), comes with the next blow (%s)" % [c[0], held, quiet, P.up()])
	await _forget()
	await M.go_to("town", "down")
	await _frames(20)
	h = M.hero
	h.life = h.max_life * 0.6
	await _frames(2)
	lower.call()
	await _frames(4)
	_line(not P.up(), "in town: nothing")
	await _ready_on("warrior", 4)
	await _forget()
	h.life = h.max_life * 0.6
	await _frames(2)
	# (no one blow takes a whole life: as many as it needs, in one frame)
	for i in 40:
		if h.alive and h.life > 0.0:
			h.hurt(h.max_life * 3.0, true)
	await _frames(4)
	_line(not P.up() and not M.potion_told and (not h.alive or h.life <= 0.0), "a blow that kills him: nothing (alive %s, life %d, told %s, up %s, unhurt %s)" % [h.alive, h.life, M.potion_told, P.up(), h.unhurt])
	await _ready_on("warrior", 4)


func _again() -> void:
	var f: Dictionary = Save.read()
	_line(f.get("meta", {}).get("potionTold") == true, "the game closed and opened: its save says so")
	M.potion_told = false
	Save.restore_meta(M, f["meta"])
	_line(M.potion_told, "and it is read back")
	await _ready_on("ranger", 4)
	_line(not await _blow(), "under the half: nothing")
	var old: Dictionary = (f["meta"] as Dictionary).duplicate(true)
	old.erase("potionTold")
	Save.restore_meta(M, old)
	_line(not M.potion_told and await _blow(), "a save from before: it comes, though that player has been shown the game (%s)" % M.loot.taught)


func _hands() -> void:
	var V := _view()
	for cls in M._arg("heroes").split(","):
		await _ready_on(cls, 4)
		_ring(6, 2.0, 3.5)
		for what in ["hold", "swipe and hold", "tap"]:
			await _forget()
			h.unhurt = true
			await _frames(60)
			var o := V * Vector2(0.72, 0.6)
			_finger(o, "down", 1)
			await _frames(1)
			if what == "swipe and hold":
				for i in 4:
					_finger(o + Vector2(-18.0 * (i + 1), 0), "drag", 1)
					await _frames(1)
			if what == "tap":
				await _frames(2)
				_finger(o, "up", 1)
				await _frames(2)
			else:
				await _frames(22)
			var under := "big %s, act '%s', kit %s" % [h.big.st if h.big != null else "-", h._act, "-" if h.kit == null else str([h.kit.channel.size(), h.kit.attack.size()])]
			h.unhurt = false
			var came: bool = await _blow()
			var uses: Array = h.uses.duplicate()
			var hp: float = M._monsters.list.reduce(func(a, m): return a + (m.life if is_instance_valid(m) else 0.0), 0.0)
			_finger(o, "up", 1)
			await _frames(3)
			var busy: bool = h._act in ["strike", "whirl"] or (h.big != null and h.big.held()) or (h.kit != null and (not h.kit.channel.is_empty() or not h.kit.windup.is_empty()))
			await _tap(_potion())
			await _frames(45)
			var hp2: float = M._monsters.list.reduce(func(a, m): return a + (m.life if is_instance_valid(m) else 0.0), 0.0)
			_line(came and not busy and h.uses == uses and not P.up(), "%s, %s under way (%s): let go; uses %s, then %s; the monsters' life %d, then %d" % [cls, what, under, uses, h.uses, hp, hp2])


func _screens() -> void:
	await _ready_on("mage" if M._arg("cls") == "" else M._arg("cls"), 4)
	_ring(12, 1.0, 3.0)
	var T = M._touch
	var name: String = M._arg("name")
	for how in ["as ever", "sides swapped", "one hand"]:
		T.mode = "one" if how == "one hand" else "auto"
		T.right_move = how == "sides swapped"
		await _forget()
		await _blow()
		await _frames(8)
		var safe := Rect2(M._hud.position, M._hud.size)
		var L: Array = P.line_at()
		var ln := Rect2(L[0] + P.position, Vector2(L[2], 7.0 * L[1]))
		var pot := Rect2(M._hud._anew.potion_at().position + M._hud.position, Vector2(S.TALL, S.TALL))
		var heard := Rect2(M._hud._flask.position * 2.0 + M._hud.position, M._hud._flask.size * 2.0)
		_line(P.up() and T.swapped() == (how == "sides swapped") and safe.encloses(ln) and safe.encloses(pot) and heard.has_point(pot.get_center()) and ln.position.x > pot.end.x + 20.0
			and absf(ln.get_center().y - pot.get_center().y) <= 1.0 and P.at_potion(_potion()),
			"%s, %s: the screen %s, safe %s; the potion %s; \"%s\" %s, size %d" % [name, how, _view(), safe, pot, P.says(), ln, L[1]])
		P.ring_t = 0.72 * P.Light.ROUND
		await _snap("%s_%s" % [name, how.replace(" ", "_")])
		await _tap(_potion())
		await _frames(20)
		_line(not P.up() and M.loot.potions == 2, "%s, %s: touched, drunk" % [name, how])
