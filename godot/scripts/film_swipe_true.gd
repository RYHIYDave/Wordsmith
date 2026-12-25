## THE SWIPE, FILMED (check_swipe_true.gd --film=two and --film=fight; tools/swipe_film.sh). TWO: an empty piece of floor, the same moves by the same clock, first with
## today's swipe, then the new: the three cuts, the Whirl, the lunge, each at full speed and at half, from two sides. HALF <0 today, 1 new> <from> <to>; SLOW <from> <to>.
## FIGHT: fifteen seconds of play against a pack, the new one alone. KEEP <from> <to>.
extends RefCounted

const Swipe := preload("res://scripts/swipe_true.gd")
const Iso := preload("res://scripts/iso.gd")
var C
var M
var h
var start := 0


func run(check) -> void:
	C = check
	M = C.M
	h = C.h
	await C._place_him(2.0)
	# (the Whirl, one turn; and no hold of the game's, so that both halves keep the same clock)
	h.talents = []
	h.arm()
	h.fx.holds = false
	for on in [false, true]:
		Swipe.ON = on
		seed(3)
		C.back(Iso.screen_dir_to_world(Vector2(1, 0)).normalized())
		await C.frames(30)
		C.bare()
		start = Engine.get_process_frames()
		for w in [Vector2(1, 0), Vector2(-1, 0.5)]:
			var way: Vector2 = Iso.screen_dir_to_world(w.normalized()).normalized()
			for slow in [false, true]:
				var a := Engine.get_process_frames()
				Engine.time_scale = 0.5 if slow else 1.0
				C.back(way)
				await _for(0.25, func(_t): pass)
				await _for(1.75, func(_t): h.auto_attack = true)
				h.auto_attack = false
				await _for(0.6, func(_t): pass)
				C.back(way)
				h.auto_whirl = true
				await _for(0.05, func(_t): pass)
				h.auto_whirl = false
				await _for(0.6, func(_t): pass)
				C.back(way)
				h.world = C.spot - way * 1.4
				h._place()
				h.auto_lunge = h.world + way * 2.8
				await _for(0.75, func(_t): pass)
				Engine.time_scale = 1.0
				if slow:
					print("SLOW %d %d" % [a - start, Engine.get_process_frames() - start])
		print("HALF %d %d %d" % [int(on), start, Engine.get_process_frames()])
	print("FILM done")


## So many seconds of the game's own time.
func _for(secs: float, each: Callable) -> void:
	var t := 0.0
	while t < secs - 1e-4:
		each.call(t)
		await M.get_tree().process_frame
		t += M.get_process_delta_time()


func fight(check) -> void:
	C = check
	M = C.M
	h = C.h
	var F = load("res://scripts/film_warrior_moves.gd").new()
	F.M = M
	F.h = h
	F.P = F.Played.new()
	F.P.M = M
	F.P.h = h
	F.words = Label.new()
	Swipe.ON = true
	h.talents = ["gswhirlwind"]
	h.arm()
	await F._to("floor6", true)
	await F._ring(10)
	F.life = 7.0
	await F._kept("NEW", 15.0)
	F.words.free()
	print("FILM done")


const Kit := preload("res://scripts/attack_kit.gd")


func _words(erupts: bool) -> void:
	M._w_put(h, 0, "front", ["eruption" if erupts else "fire"])
	for i in [1, 2]:
		h.loadout.put(i, "front", "fire")


## FIRE, today and new by one clock, one struck: the three cuts, the Whirl, the leap, Eruption; at full speed, then (not with --once=1) at half.
func fire_two(check) -> void:
	C = check
	M = C.M
	h = C.h
	await C._place_him(2.0, 2)
	h.fx.holds = false
	var way: Vector2 = Iso.screen_dir_to_world(Vector2(1, 0.12).normalized()).normalized()
	for on in [false, true]:
		Swipe.ON = on
		Kit.ON = on
		seed(3)
		h.fx.kit.clear()
		h.talents = []
		h.arm()
		_words(false)
		C.targets(1, way)
		C.back(way)
		await C.frames(60)
		C.bare()
		start = Engine.get_process_frames()
		for slow in ([false] if M._arg("once") == "1" else [false, true]):
			var a := Engine.get_process_frames()
			Engine.time_scale = 0.5 if slow else 1.0
			_words(false)
			C.targets(1, way)
			C.back(way)
			await _for(0.2, func(_t): pass)
			await _for(1.75, func(_t): h.auto_attack = true)
			h.auto_attack = false
			await _for(0.75, func(_t): pass)
			C.targets(1, way)
			C.back(way)
			h.auto_whirl = true
			await _for(0.05, func(_t): pass)
			h.auto_whirl = false
			await _for(1.05, func(_t): pass)
			C.targets(1, way)
			C.back(way)
			h.world = C.spot - way * 2.2
			h._place()
			h.auto_lunge = h.world + way * 2.6
			await _for(1.2, func(_t): pass)
			_words(true)
			C.targets(1, way)
			C.back(way)
			h.melds.heat[0] = int(h.Words.TEN_TUNE["eruptionEvery"])
			await _for(0.1, func(_t): h.auto_attack = true)
			h.auto_attack = false
			await _for(1.9, func(_t): pass)
			Engine.time_scale = 1.0
			if slow:
				print("SLOW %d %d" % [a - start, Engine.get_process_frames() - start])
		print("HALF %d %d %d" % [int(on), start, Engine.get_process_frames()])
	print("FILM done")


## A pack comes at him: Flame, then Eruption; the new alone.
func fire_fight(check) -> void:
	C = check
	M = C.M
	h = C.h
	C.with_all = true
	Swipe.ON = true
	Kit.ON = true
	await C._place_him(1.45, 6)
	# (for the film alone: a wider pool of light round him than the game gives, so that he and whoever he strikes are seen)
	M.get_tree().process_frame.connect(func() -> void:
		if h.fx.look != null:
			h.fx.look.spot(Vector2(h.fx.gx(h.world.x, h.world.y), h.fx.gy(h.world.x, h.world.y) - 8.0), 190.0, 0.8))
	var F = load("res://scripts/film_warrior_moves.gd").new()
	F.M = M
	F.h = h
	F.P = F.Played.new()
	F.P.M = M
	F.P.h = h
	h.world = C.spot
	h._place()
	for k in C.pack.size():
		var o = C.pack[k]
		o.world = M._free_near(C.spot + F.RING[k % F.RING.size()] * (1.0 if k < F.RING.size() else 1.3))
		o._place()
	seed(11)
	await C.frames(20)
	# (enough of it that some still stand as the film ends)
	F.life = 60.0
	var a := Engine.get_process_frames()
	_words(false)
	await F._play(7.6)
	_words(true)
	await F._play(6.4)
	print("STANDING ", M._monsters.list.filter(func(o): return is_instance_valid(o) and not o.dead and o.world.distance_to(h.world) < 6.0).size())
	print("KEEP %d %d FIGHT" % [a, Engine.get_process_frames()])
	print("FILM done")


const OF := ["frost", "lightning", "poison", "scald"]


## (--words=frost,poison: only these)
func _of() -> Array:
	return OF if M._arg("words") == "" else Array(M._arg("words").split(","))


## Nothing of the word before is left on them.
func _well() -> void:
	for m in C.pack:
		if is_instance_valid(m):
			for q in ["chill_t", "chill", "frozen_t", "poison_t", "burn_t", "shock_dmg", "stun_t"]:
				if m.get(q) != null:
					m.set(q, 0.0)


## FOUR MATERIALS, ONE AFTER THE OTHER, at one size, the new alone: his three cuts of each. SEG 3 <word> <from> <from> <to>.
func in_a_row(check) -> void:
	C = check
	M = C.M
	h = C.h
	await C._place_him(2.0, 2)
	h.fx.holds = false
	var way: Vector2 = Iso.screen_dir_to_world(Vector2(1, 0.12).normalized()).normalized()
	Swipe.ON = true
	Kit.ON = true
	for word: String in ["fire", "frost", "lightning", "poison"]:
		h.fx.kit.clear()
		h.talents = []
		h.arm()
		M._w_put(h, 0, "front", [word])
		C.targets(1, way)
		C.back(way)
		await C.frames(75)
		C.bare()
		seed(4)
		_well()
		C.targets(1, way)
		C.back(way)
		var from := Engine.get_process_frames()
		await _for(0.08, func(_t): pass)
		await _for(1.45, func(_t): h.auto_attack = true)
		h.auto_attack = false
		await _for(0.6, func(_t): pass)
		print("SEG 3 %s %d %d %d" % [word, from, from, Engine.get_process_frames()])
	print("FILM done")


## ICE, LIGHTNING, VENOM, and FIRE AND ICE MET (tools/materials_film.sh): each word on his Strike, today and new by one clock: two cuts at full speed, then one slowed.
## SEG <0 today, 1 new> <word> <from> <slowed from> <to>.
func materials(check) -> void:
	C = check
	M = C.M
	h = C.h
	if M._arg("floor") == "floor3":
		C.first_of = "skeleton"
	await C._place_him(2.5, 2)
	h.fx.holds = false
	var way: Vector2 = Iso.screen_dir_to_world(Vector2(1, 0.12).normalized()).normalized()
	for word: String in _of():
		for on in [false, true]:
			Swipe.ON = on
			Kit.ON = on
			h.fx.kit.clear()
			h.talents = []
			h.arm()
			M._w_put(h, 0, "front", [word])
			C.targets(1, way)
			C.back(way)
			await C.frames(75)
			C.bare()
			_well()
			seed(4)
			var from := Engine.get_process_frames()
			var half := from
			for slow in [false, true]:
				C.targets(1, way)
				C.back(way)
				if slow:
					half = Engine.get_process_frames()
					Engine.time_scale = 0.4
				await _for(0.08, func(_t): pass)
				await _for(0.3 if slow else 1.0, func(_t): h.auto_attack = true)
				h.auto_attack = false
				await _for(0.75, func(_t): pass)
			Engine.time_scale = 1.0
			print("SEG %d %s %d %d %d" % [int(on), word, from, half, Engine.get_process_frames()])
	print("FILM done")


## A pack comes at him, one word after the other. SEG 2 <word> <from> <from> <to>.
func material_pack(check) -> void:
	C = check
	M = C.M
	h = C.h
	C.with_all = true
	Swipe.ON = true
	Kit.ON = true
	C.first_of = "skeleton"
	await C._place_him(1.45, 6)
	M.get_tree().process_frame.connect(func() -> void:
		if h.fx.look != null:
			h.fx.look.spot(Vector2(h.fx.gx(h.world.x, h.world.y), h.fx.gy(h.world.x, h.world.y) - 8.0), 190.0, 0.8))
	var F = load("res://scripts/film_warrior_moves.gd").new()
	F.M = M
	F.h = h
	F.P = F.Played.new()
	F.P.M = M
	F.P.h = h
	F.life = 90.0
	for word: String in _of():
		h.world = C.spot
		h._place()
		M._w_put(h, 0, "front", [word])
		for i in [1, 2]:
			h.loadout.put(i, "front", word)
		for k in C.pack.size():
			var o = C.pack[k]
			if is_instance_valid(o) and not o.dead:
				o.world = M._free_near(C.spot + F.RING[k % F.RING.size()])
				o._place()
		h.fx.kit.clear()
		seed(11)
		await C.frames(45)
		_well()
		var a := Engine.get_process_frames()
		await F._play(4.6)
		print("SEG 2 %s %d %d %d" % [word, a, a, Engine.get_process_frames()])
	print("FILM done")
