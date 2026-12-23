## THE WARRIOR MOVES ANEW, FILMED (check_warrior_moves.gd --film=1; tools/warrior_moves_film.sh): one run; what is kept of it is printed, KEEP <from> <to>,
## in pictures of the film. He is played by this script through the game's own moves; nothing fells him till his fall; the drops are held back.
extends RefCounted

const Moves := preload("res://scripts/warrior_moves.gd")
const Iso := preload("res://scripts/iso.gd")
const Finder := preload("res://scripts/check_ranger_run.gd")
const RING := [Vector2(3.0, -3.4), Vector2(0.6, -5.2), Vector2(5.4, -1.4), Vector2(1.6, 4.2), Vector2(5.4, 1.6), Vector2(5.6, -3.0), Vector2(-3.4, 2.4), Vector2(-2.4, -4.4), Vector2(0.4, 6.4), Vector2(-5.0, -1.0)]
const Played := preload("res://scripts/check_warrior_anew.gd")
var M
var h
var P
var words: Label


func run(main, hero) -> void:
	M = main
	h = hero
	P = Played.new()
	P.M = M
	P.h = h
	var layer := CanvasLayer.new()
	layer.layer = 90
	M.add_child(layer)
	words = Label.new()
	words.add_theme_font_size_override("font_size", 26)
	words.add_theme_color_override("font_outline_color", Color("#0e0c24"))
	words.add_theme_constant_override("outline_size", 8)
	words.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	# (at the top, beside where the game's own banners come, left of the map)
	words.position = Vector2(0, 6)
	words.size = Vector2(M.get_viewport().get_visible_rect().size.x * 0.88, 34)
	layer.add_child(words)
	h.talents = ["gswhirlwind"]
	h.arm()
	# the same twelve seconds, today and new
	# (one floor, one spot: the second half's three wait out of the world till the first's have fallen)
	await _to("floor6", false)
	var six: Array = await _ring(4, ["dagger"])
	print("FILM six: ", six.size())
	var spot: Vector2 = h.world
	for o in six.slice(2):
		M._monsters.list.erase(o)
		o.get_parent().remove_child(o)
	await _kept("TODAY", 12.0)
	var room: Node = six[0].get_parent() if is_instance_valid(six[0]) else M._monsters
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o):
			M._monsters.list.erase(o)
			o.queue_free()
	Moves.ON = true
	h._lay_arts({})
	h.world = spot
	h._place()
	h._whirl_cd = 0.0
	h._lunge_cd = 0.0
	h._turn(Vector2(1, 0))
	await M._wait(3.0)
	for k in 2:
		var o = six[2 + k]
		room.add_child(o)
		M._monsters.list.append(o)
		o.world = M._free_near(spot + RING[k])
		o._place()
	seed(11)
	await M._wait(0.2)
	await _kept("NEW", 12.0)
	await _to("floor6", true)
	await _ring(10)
	life = 5.0
	await _kept("A WHOLE ROOM", 8.0)
	await _big()
	await _boss()
	await _slow()
	print("FILM done")


func _to(place: String, on: bool) -> void:
	Moves.ON = on
	h._lay_arts({})
	if M.place != place or true:
		M.go_to(place, "start")
		# (the place's name has gone)
	await M._wait(4.5)
	h.walked = 9999.0
	h.unhurt = true
	h._whirl_cd = 0.0
	h._lunge_cd = 0.0
	if M.sight != null:
		M.sight.see_all()
	seed(11)


## An open place, and so many of the floor's plain monsters at the same spots round him; the rest sent away.
func _ring(many: int, kinds := []) -> Array:
	var finder := Finder.new()
	finder.M = M
	finder.h = h
	h.world = finder._open_spot(6)
	h._place()
	var near: Array = M._monsters.list.filter(func(o): return is_instance_valid(o) and not o.boss and not o.dead and not o.elite and not o.champion and o.words.is_empty() and not o.def.get("ranged", false) and not str(o.kind).contains("golem") and not str(o.kind) in ["firepot", "chanter"])
	print("FILM plain ones: ", near.size())
	if not kinds.is_empty():
		near = near.filter(func(o): return str(o.kind) in kinds)
	if near.size() < many:
		var c := {}
		for o in M._monsters.list:
			if is_instance_valid(o):
				c[str(o.kind)] = int(c.get(str(o.kind), 0)) + 1
		print("FILM too few: ", near.size(), " of ", c)
	near.sort_custom(func(p, q): return [str(p.kind), p.world.x, p.world.y] < [str(q.kind), q.world.x, q.world.y])
	var keep := []
	for k in mini(many, near.size()):
		var o = near[k * near.size() / many]
		o.world = M._free_near(h.world + RING[k])
		o._place()
		keep.append(o)
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o) and not keep.has(o):
			M._monsters.list.erase(o)
			o.queue_free()
	print("FILM ring: ", keep.map(func(o): return o.kind))
	seed(11)
	await M._wait(0.2)
	return keep


func _kept(what: String, secs: float, only = null) -> void:
	words.text = what
	var a := Engine.get_process_frames()
	await _play(secs, only)
	print("KEEP %d %d %s" % [a, Engine.get_process_frames(), what])
	words.text = ""


## Taps at what is near, the hold twice, the swipe now and then. `only`: this one alone (a boss, a big one).
var life := 17.0
func _play(secs: float, only = null) -> void:
	var t := 0.0
	var hold_at := [5.2, 10.6, 16.0]
	var leap_at := [0.2, 9.2, 15.0, 20.0]
	var hold := 0.0
	var full := {}
	while t < secs:
		await M.get_tree().process_frame
		var dt: float = M.get_process_delta_time()
		t += dt
		hold -= dt
		h.life = h.max_life
		h.mana = h.max_mana
		h.auto_whirl = hold > 0.0
		for o in M._monsters.list:
			if is_instance_valid(o) and not o.boss and o != only and not full.has(o.get_instance_id()):
				# (about five blows each, so that a chain is seen)
				full[o.get_instance_id()] = true
				o.life = minf(o.life, float(h.stats.get("dmg_max", 20.0)) * life)
		var near: Array = P._foes() if only == null else ([only] if is_instance_valid(only) and not only.dead else [])
		if near.is_empty() or near[0].world.distance_to(h.world) > 12.0:
			h.auto_dir = Vector2.ZERO
			if only == null and not near.is_empty():
				P._to_crowd()
			continue
		var to: Vector2 = near[0].world - h.world
		var far := to.length() - (float(near[0].r) - 0.3 if only != null else 0.0)
		var scr: Vector2 = Iso.to_screen(to.x, to.y).normalized()
		if hold > 0.0:
			h.auto_dir = scr if far > 0.9 else Vector2.ZERO
		elif not hold_at.is_empty() and t > hold_at[0] and far < 2.2:
			hold_at.pop_front()
			h._whirl_cd = 0.0
			hold = 1.9
		elif not leap_at.is_empty() and t > leap_at[0] and far > 2.4:
			h.auto_dir = Vector2.ZERO
			leap_at.pop_front()
			h._lunge_cd = 0.0
			h.auto_lunge = near[0].world - to.normalized() * 0.9
		elif far > 1.4:
			h.auto_dir = scr
		else:
			h.auto_dir = Vector2.ZERO
			h._turn(to.normalized())
			h.auto_attack = true
	h.auto_whirl = false
	h.auto_dir = Vector2.ZERO


func _alone(m) -> void:
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o) and o != m:
			M._monsters.list.erase(o)
			o.queue_free()


func _big() -> void:
	await _to("floor6", true)
	var best = null
	for o in M._monsters.list:
		if is_instance_valid(o) and not o.boss and str(o.kind).contains("golem") and (best == null or float(o.r) > float(best.r)):
			best = o
	if best == null:
		best = P._foes()[0]
	_alone(best)
	h.world = M._free_near(best.world + Iso.screen_dir_to_world(Vector2(-1, 0.3)).normalized() * 4.0)
	h._place()
	await M._wait(0.3)
	print("FILM the big one: ", best.kind, " ", best.r)
	await _kept("A BIG ONE", 6.0, best)


func _boss() -> void:
	await _to("floor6", true)
	var b = null
	for o in M._monsters.list:
		if is_instance_valid(o) and o.boss:
			b = o
	if b == null:
		print("FILM no boss here")
		return
	_alone(b)
	h.world = M._free_near(b.world + Iso.screen_dir_to_world(Vector2(-0.5, 1.0)).normalized() * 5.0)
	h._place()
	M._monsters.wake(b)
	await M._wait(7.0)
	print("FILM the boss: ", b.kind)
	await _kept("A BOSS", 19.0, b)


func _slow() -> void:
	await _to("floor6", true)
	await _ring(1)
	var one = P._foes()[0]
	one.max_life = 99999.0
	one.life = 99999.0
	h.world = M._free_near(one.world + Iso.screen_dir_to_world(Vector2(-1, 0.15)).normalized() * 4.0)
	h._place()
	await M._wait(0.4)
	one.stun_t = 99.0
	words.text = "AT A THIRD OF THE SPEED"
	var a := Engine.get_process_frames()
	Engine.time_scale = 1.0 / 3.0
	h._lunge_cd = 0.0
	h.auto_lunge = h.world + (one.world - h.world) * 0.72
	await _beat(0.8, one, false)
	await _beat(2.35, one, true)
	h._whirl_cd = 0.0
	h.auto_whirl = true
	await _beat(1.0, one, false)
	h.auto_whirl = false
	await _beat(0.7, one, false)
	words.text = "HIS FALL, AT HALF THE SPEED"
	Engine.time_scale = 0.5
	h.unhurt = false
	h.stays_down = true
	_alone(null)
	h.hurt(999999.0, true)
	while h._down_for < 1.97:
		await M.get_tree().process_frame
	print("KEEP %d %d slow and fall" % [a, Engine.get_process_frames()])


func _beat(secs: float, one, taps: bool) -> void:
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		h.life = h.max_life
		if is_instance_valid(one):
			one.life = one.max_life
			one.stun_t = 99.0
			if taps:
				var to: Vector2 = one.world - h.world
				if to.length() > 1.5 and h._act == "":
					h.auto_dir = Iso.to_screen(to.x, to.y).normalized()
				else:
					h.auto_dir = Vector2.ZERO
					h._turn(to.normalized())
					h.auto_attack = true
			else:
				h.auto_dir = Vector2.ZERO
