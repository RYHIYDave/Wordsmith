## THE MAGE PAINTED ANEW, FILMED: --only=mageanewfilm --mageanew=1 --heroglowbehind=1, with --write-movie <file>.avi before the `--`. She fights the
## floor's own monsters on floor 6 and on floor 8, played by a small hand of its own (it runs, aims, taps and holds through the game's
## own buttons); between the two, one moment of the fight held still and shown twice, today beside new.
extends RefCounted

const BakedHero := preload("res://scripts/baked_hero.gd")

var M
var h
var _casting := 0.0
var _orb_in := 1.5
var _off_in := 3.0
var _it = null
var _way := Vector2.ZERO
var _way_for := 0.0
var _home := Vector2.ZERO
var _taps := 0
var _orbs := 0
var _fell := 0


func _near() -> Array:
	var out: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and not m.boss)
	out.sort_custom(func(a, b): return a.world.distance_to(h.world) < b.world.distance_to(h.world))
	return out


func _go(world: Vector2) -> void:
	var s := Vector2(world.x - world.y, (world.x + world.y) * 0.5)
	s = s.normalized() if s.length() > 0.01 else Vector2.ZERO
	for a in [["move_left", -s.x], ["move_right", s.x], ["move_up", -s.y], ["move_down", s.y]]:
		if float(a[1]) > 0.15:
			Input.action_press(a[0], float(a[1]))
		else:
			Input.action_release(a[0])


func _let_go() -> void:
	for a in ["move_left", "move_right", "move_up", "move_down", "attack", "whirl", "lunge"]:
		Input.action_release(a)


## `secs` of the fight.
func _fight(secs: float) -> void:
	var t := 0.0
	var side := 1.0
	var turn := 0.0
	while t < secs:
		await M.get_tree().process_frame
		var dt: float = M.get_process_delta_time()
		t += dt
		h.life = maxf(h.life, h.max_life * 0.45)
		_casting = maxf(0.0, _casting - dt)
		_orb_in -= dt
		_off_in -= dt
		Input.action_release("lunge")
		turn -= dt
		if turn <= 0.0:
			turn = 1.6
			side = -side
		var near := _near()
		if near.is_empty():
			_go(Vector2.ZERO)
			continue
		# (one of them at a time: another only when he has fallen, or is by far the nearer)
		if _it == null or not is_instance_valid(_it) or _it.dead or near[0].world.distance_to(h.world) < _it.world.distance_to(h.world) - 2.5:
			_it = near[0]
		var m = _it
		_way_for -= dt
		var to: Vector2 = m.world - h.world
		var far := to.length()
		if M._touch != null:
			M._touch.lock = m
		if _casting > 0.0:
			_go(Vector2.ZERO)
			continue
		Input.action_release("whirl")
		if far < 1.9 and _off_in <= 0.0:
			# (hard pressed: her swipe, away from him)
			Input.action_release("attack")
			h._turn(-to)
			_go(-to.normalized() + side * Vector2(-to.y, to.x).normalized() * 0.5)
			Input.action_press("lunge")
			_off_in = 4.0
			_casting = 0.0
			continue
		if far > 6.0:
			Input.action_release("attack")
			# (round what stands in the way: the floor's own path where it has one)
			if _way_for <= 0.0:
				_way = to
				_way_for = 0.25
			_go(_way)
		elif _orb_in <= 0.0 and near.size() > 1:
			_go(Vector2.ZERO)
			Input.action_release("attack")
			h._turn(to)
			Input.action_press("whirl")
			_casting = 0.75
			_orb_in = 3.4
			_orbs += 1
		elif _way_for > 0.0 or far < 2.2 or fmod(t, 2.6) < 0.1:
			# (a few steps off and round, running)
			Input.action_release("attack")
			if _way_for <= 0.0:
				_way = -to.normalized() + side * Vector2(-to.y, to.x).normalized() * 0.9
				_way_for = 0.7
			_go(_way)
		else:
			_go(Vector2.ZERO)
			h._turn(to)
			Input.action_press("attack")
			_casting = 0.42
			_taps += 1
	_let_go()


func _to(fl: int) -> void:
	await M.go_to("floor%d" % fl, "start")
	await M._wait(0.4)
	if M.sight != null:
		M.sight.see_all()
	# (the quarry's golems and the gorge's guardians, each far bigger than she is and in the way of the eye, are left out of the film)
	for m in M._monsters.list:
		if is_instance_valid(m) and ("golem" in str(m.kind).to_lower() or "guardian" in str(m.kind).to_lower()):
			m.world = h.world + Vector2(90, 90)
			m._place()
	_home = h.world
	var near := _near()
	# (beside the thickest of the monsters not far in)
	var best = null
	var most := -1
	for m in near.slice(0, 40):
		var n: int = near.filter(func(o): return o.world.distance_to(m.world) < 5.0).size()
		# (a real pack, not a wall of them)
		if n > most and n <= 6:
			most = n
			best = m
	if best != null:
		h.world = M._free_near(best.world + Vector2(4.0, 3.0))
	print("MAGEANEWFILM floor %d: a pack of %d" % [fl, most])


## The moment held: the screen as it is with her today and with her new, side by side.
func _beside(sets: Dictionary) -> void:
	Engine.time_scale = 0.0
	var tails: Dictionary = JSON.parse_string(preload("res://scripts/ink.gd").words("res://assets/heroes/clips.json"))["tails"]
	var was: Dictionary = {}
	for id in h.tails.chains:
		was[id] = h.tails.chains[id]["def"]
	var pics := {}
	for on in [false, true]:
		h.HERO_GLOW_BEHIND = on
		h.art = sets[on]
		h.arts["dungeon"] = sets[on]
		for id in was:
			h.tails.chains[id]["def"] = was[id] if on else tails[id]
		for i in 3:
			await M.get_tree().process_frame
		await RenderingServer.frame_post_draw
		pics[on] = M.get_viewport().get_texture().get_image()
	var layer := CanvasLayer.new()
	layer.layer = 127
	M.add_child(layer)
	var size: Vector2 = M.get_viewport().get_visible_rect().size
	for on in [false, true]:
		var img: Image = pics[on]
		var w := img.get_width()
		var hh := img.get_height()
		var cut := img.get_region(Rect2i(w * 3 / 8, hh * 27 / 100, w / 4, hh / 2))
		var r := TextureRect.new()
		r.texture = ImageTexture.create_from_image(cut)
		r.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		r.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		r.position = Vector2(size.x / 2.0 if on else 0.0, 0.0)
		r.size = Vector2(size.x / 2.0, size.y)
		layer.add_child(r)
		var l := Label.new()
		l.text = "NEW" if on else "TODAY"
		l.position = Vector2(size.x / 2.0 + 20.0 if on else 20.0, 12.0)
		l.add_theme_font_size_override("font_size", int(size.y / 14.0))
		l.add_theme_color_override("font_outline_color", Color(0.05, 0.05, 0.12))
		l.add_theme_constant_override("outline_size", 8)
		layer.add_child(l)
	for i in 150:
		await M.get_tree().process_frame
	layer.queue_free()
	Engine.time_scale = 1.0


func run(main, hero, _dir: String) -> void:
	# (THE MAGE DRAWN LARGE beside today's: first/film_mage.gd)
	if main._arg("firstfilm") == "1":
		await load("res://scripts/first/film_mage.gd").new().run(main, hero, _dir)
		return
	M = main
	h = hero
	M.loot.level = 12
	M.loot.taught = true
	h.walked = 100000.0
	var was: bool = BakedHero.MAGE_ANEW
	BakedHero.MAGE_ANEW = false
	var today := BakedHero.new("res://assets/heroes", "mage")
	BakedHero.MAGE_ANEW = was
	M.set_class("mage", true)
	M.way_depth = 9
	await _to(6)
	print("MAGEANEWFILM begins at %.2f" % (Engine.get_process_frames() / 30.0))
	await _fight(21.0)
	# (the moment: she turns on the nearest, to the lower right, with room round her, and the crystal goes up over her in the Wave)
	var near := _near()
	if not near.is_empty():
		var it = near[0]
		# (on the clear ground by the stair she came up)
		h.world = M._free_near(_home + Vector2(2.6, 2.6))
		it.world = M._free_near(h.world + Vector2(3.6, 0.4))
		it._place()
		for m in near.slice(1):
			if m.world.distance_to(h.world) < 5.0:
				m.world = M._free_near(h.world + (m.world - h.world).normalized() * 5.5 + Vector2(-1.0, -1.0))
				m._place()
		if M._touch != null:
			M._touch.lock = it
		h._turn(it.world - h.world)
		await M._wait(0.2)
	Input.action_press("attack")
	await M._wait(0.1)
	Input.action_release("attack")
	await _beside({false: today, true: h.arts["dungeon"]})
	await _fight(2.0)
	await _to(8)
	await _fight(23.0)
	print("MAGEANEWFILM ends at %.2f: %d Waves, %d Orbs, her pictures from %s" % [Engine.get_process_frames() / 30.0, _taps, _orbs, h.arts["dungeon"]._dir])
