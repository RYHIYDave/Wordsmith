## THE SMOKE STEP'S OWN LOOK (heroes/warlock.gd SHADOW_STEP_LOOK, heroes/warlock_look.gd; off till he has seen it: PICTURES FIRST).
## His words, 6 Dec 2026: “The shadow step has no look for the demon or the warlock”.
##   `--only=smokestep --shots=<dir>`: the Warlock on floor 5 with a pack held before him; he steps through it as a man and as the
##     demon, the switch off and on. Lines of what each comes to: off, nothing new is drawn and his picture stays whole all the way;
##     on, his shape left where he stood crumbles to smoke, he goes as smoke and is whole again where he lands, in both forms.
##   `--only=smokestepfilm --shots=<dir>`: the same, filmed: every picture (<dir>/<part>/00001.jpg ...) for ffmpeg at 30 a second,
##     four parts (man_today, man_new, demon_today, demon_new), and where each step begins (<dir>/steps.txt).
extends RefCounted

const Warlock := preload("res://scripts/heroes/warlock.gd")

var M
var h
var dir := ""
var n := 0
var bad: Array = []
var _part := ""
var _grab_n := 0
var _steps := ""
var _title: Label
var _sub: Label
var _home := Vector2.ZERO
var _pack: Array = []


func _line(ok: bool, s: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("SMOKESTEP %02d %s: %s" % [n, "OK" if ok else "WRONG", s])


func _wait(secs: float) -> void:
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()


func _grab() -> void:
	if _part == "":
		return
	_grab_n += 1
	var img: Image = M.get_viewport().get_texture().get_image()
	if img.get_width() != 1266:
		img.resize(1266, 585, Image.INTERPOLATE_NEAREST)
	img.save_jpg("%s/%s/%05d.jpg" % [dir, _part, _grab_n], 0.93)


func _labels() -> void:
	var layer := CanvasLayer.new()
	layer.layer = 120
	M.add_child(layer)
	var back := ColorRect.new()
	back.color = Color(0.02, 0.03, 0.06, 0.78)
	back.size = Vector2(1266, 76)
	layer.add_child(back)
	_title = Label.new()
	_title.position = Vector2(24, 6)
	_title.add_theme_font_size_override("font_size", 30)
	_title.add_theme_color_override("font_color", Color(1, 1, 1))
	layer.add_child(_title)
	_sub = Label.new()
	_sub.position = Vector2(24, 42)
	_sub.add_theme_font_size_override("font_size", 21)
	_sub.add_theme_color_override("font_color", Color(0.75, 0.95, 1.0))
	layer.add_child(_sub)


## The nearest spot with open floor from 3 tiles behind him to 9 before him (+x) and 4 each side: he is set there, facing +x.
func _open_line() -> void:
	var at := Vector2i(floori(h.world.x), floori(h.world.y))
	for r in 60:
		for dy in range(-r, r + 1):
			for dx in range(-r, r + 1):
				if maxi(absi(dx), absi(dy)) != r:
					continue
				var c := at + Vector2i(dx, dy)
				var clear := true
				for y in range(-4, 5):
					for x in range(-3, 10):
						if not h.map.open_at(c.x + x, c.y + y):
							clear = false
							break
					if not clear:
						break
				if clear:
					h.world = Vector2(c.x + 0.5, c.y + 0.5)
					h.face = Vector2(1, 0)
					_home = h.world
					return


## Three of the floor's own held in a knot `far` tiles before him, too tough to fall; the rest put away.
func _hold_pack(far: float) -> void:
	var pool: Array = []
	for o in M._monsters.list:
		if is_instance_valid(o) and not o.dead and not o.boss and o.state != "rise":
			pool.append(o)
	pool.sort_custom(func(a, b): return a.world.distance_to(h.world) < b.world.distance_to(h.world))
	for o in pool.slice(3):
		o.world = Vector2(-400, -400)
		o.state = "sleep"
		o.speed = 0.0
		o._cd = 1e9
		o._place()
	_pack = []
	var spots := [Vector2(0, -0.9), Vector2(0.4, 0.8), Vector2(-0.5, 0.1)]
	for k in mini(3, pool.size()):
		var m = pool[k]
		m.world = _home + Vector2(far, 0) + spots[k]
		m._place()
		m.max_life = maxf(m.max_life, 100000.0)
		m.life = m.max_life
		m.speed = 0.0
		m.state = "recover"
		m._t = 1e9
		m._cd = 1e9
		_pack.append(m)


func _fresh() -> void:
	for m in _pack:
		if is_instance_valid(m):
			m.life = m.max_life
			m.curse_t = 0.0
			m.hell_t = 0.0
	h.life = h.max_life
	h.mana = h.max_mana


func _form(f: String) -> void:
	var kit = h.kit
	kit.change = {}
	kit._become(f)
	kit.pact = float(Warlock.W["pact"]["full"]) if f == "demon" else 0.0
	h.world = _home
	h.face = Vector2(1, 0)
	h._turn(Vector2(1, 0))


## One step to `to` (as his Space does); what was seen of him on the way: {min_a: the least his picture was, ghosts: the most of his
## shapes left behind standing at once, smoke: the most puffs of his smoke in the air at once, whole_at_end: his picture whole the
## moment he lands, frames}.
func _step(to: Vector2) -> Dictionary:
	var kit = h.kit
	kit.charges[2] = 1
	h.mana = h.max_mana
	if _part != "":
		_steps += "%s %d\n" % [_part, _grab_n + 1]
	kit._use_evasive(to, (to - h.world).normalized())
	var out := {"min_a": 1.0, "ghosts": 0, "smoke": 0, "whole_at_end": false, "frames": 0, "moved": not kit.move.is_empty()}
	var look = kit.look
	while not kit.move.is_empty() and out["frames"] < 60:
		await M.get_tree().process_frame
		out["frames"] += 1
		out["min_a"] = minf(out["min_a"], h._sprite.modulate.a)
		if look != null and look.has_method("step_seen"):
			var s: Dictionary = look.step_seen()
			out["ghosts"] = maxi(out["ghosts"], int(s["ghosts"]))
			out["smoke"] = maxi(out["smoke"], int(s["puffs"]))
	await M.get_tree().process_frame
	out["whole_at_end"] = h._sprite.modulate.a >= 1.0
	return out


func _setup() -> void:
	M.go_to("floor5", "start")
	await _wait(1.4)
	if M.sight != null:
		M.sight.see_all()
	M.set_class("warlock", true)
	M._kit_look()
	M.loot.level = 20
	M.loot.points = 0
	h.talents = ["hunger", "feast", "terribleroar", "bloodlust"]
	for f in ["met", "quick", "slow", "evade", "flask"]:
		M.guide.set(f, true)
	M.loot.taught = true
	h.walked = 100000.0
	h.unhurt = true
	_open_line()
	_hold_pack(3.0)
	await _wait(3.0)
	_fresh()


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	await _setup()
	var was: bool = Warlock.SHADOW_STEP_LOOK
	for f in ["man", "demon"]:
		for on in [false, true]:
			Warlock.SHADOW_STEP_LOOK = on
			_form(f)
			await _wait(0.6)
			_fresh()
			var s: Dictionary = await _step(_home + Vector2(6.0, 0.0))
			if on:
				await _wait(0.1)
				await M._snap("%s/smokestep_%s_new.png" % [dir, f])
			if not on:
				_line(s["moved"] and s["min_a"] >= 1.0 and s["ghosts"] == 0 and s["smoke"] == 0,
					"%s, switch off: he stepped (%d frames); his picture whole all the way (least %.2f), %d shapes left, %d puffs: nothing new" % [f, s["frames"], s["min_a"], s["ghosts"], s["smoke"]])
			else:
				_line(s["moved"] and s["min_a"] < 0.05 and s["ghosts"] >= 1 and s["smoke"] >= (14 if f == "demon" else 8) and s["whole_at_end"],
					"%s, switch on: he stepped (%d frames); went to smoke (his picture down to %.2f), %d shape left crumbling where he stood, %d puffs at most, whole again as he lands: %s" % [f, s["frames"], s["min_a"], s["ghosts"], s["smoke"], s["whole_at_end"]])
			await _wait(0.8)
	# (the look gone with the switch back off: nothing left standing or in the air a second later)
	Warlock.SHADOW_STEP_LOOK = false
	await _wait(1.2)
	var left: Dictionary = h.kit.look.step_seen() if h.kit.look != null and h.kit.look.has_method("step_seen") else {"ghosts": 0, "puffs": 0}
	_line(int(left["ghosts"]) == 0 and int(left["puffs"]) == 0 and h._sprite.modulate.a >= 1.0, "a second after: nothing of it left (%d shapes, %d puffs), his picture whole" % [left["ghosts"], left["puffs"]])
	Warlock.SHADOW_STEP_LOOK = was
	print("SMOKESTEP: %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " " + str(bad)])


func film(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	_labels()
	_title.text = ""
	_sub.text = ""
	await _setup()
	RenderingServer.frame_post_draw.connect(_grab)
	var was: bool = Warlock.SHADOW_STEP_LOOK
	for f in ["man", "demon"]:
		for on in [false, true]:
			Warlock.SHADOW_STEP_LOOK = on
			_part = ""
			_form(f)
			_title.text = "%s: %s" % ["TODAY" if not on else "NEW (behind its switch, off)", "the Warlock's Smoke Step" if f == "man" else "the demon's Smoke Step"]
			_sub.text = "today: nothing on him as he steps, only smoke on the floor" if not on else (
				"he crumbles to his smoke, streaks through, and forms again where he lands" if f == "man" else
				"the demon bursts into its own black smoke, tears through, and forms again where it lands")
			await _wait(0.5)
			_fresh()
			_grab_n = 0
			_part = "%s_%s" % [f, "new" if on else "today"]
			DirAccess.make_dir_recursive_absolute("%s/%s" % [dir, _part])
			await _wait(0.6)
			for to in [_home + Vector2(6.0, 0.0), _home + Vector2(1.0, 1.5), _home + Vector2(6.0, -1.0)]:
				await _step(to)
				_fresh()
				await _wait(1.0)
			_part = ""
	var f := FileAccess.open(dir + "/steps.txt", FileAccess.WRITE)
	f.store_string(_steps)
	f.close()
	Warlock.SHADOW_STEP_LOOK = was
	print("SMOKESTEPFILM: done")
