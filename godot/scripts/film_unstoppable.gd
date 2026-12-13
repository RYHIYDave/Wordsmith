## CHARGING OF THE UNSTOPPABLE, ITS FILM FOR HIM (class_words.gd; docs/mockups/class_words/unstoppable_brawler.mp4):
## `--only=unstoppablefilm --place=floor1 --cls=brawler --classwords=1 --newsounds=1`, under Godot's movie maker. The Brawler's Punch
## carries Charging in front and behind (Punch of the Unstoppable): he lunges into a knot of skeletons and is Unstoppable 2 s; a
## knockback is thrown at him and does not move him, a Chill does not slow him (he walks on through them at his own pace); 2 s on,
## gone, the same knockback moves him. Each moment printed as `FILMCAP <frame> <caption>`.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")

var M
var h


func _wait(secs: float) -> void:
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()


func _cap(text: String) -> void:
	print("FILMCAP %d %s" % [Engine.get_frames_drawn(), text])


func _hold(m, at: Vector2) -> void:
	m.world = at
	m.max_life = maxf(m.max_life, 100000.0)
	m.life = m.max_life
	m.state = "recover"
	m._t = 1e9
	m._cd = 1e9
	m.speed = 0.0
	m._place()


func run(main, hero, _dir: String) -> void:
	M = main
	h = hero
	for f in ["met", "quick", "slow", "evade", "flask"]:
		M.guide.set(f, true)
	M.loot.taught = true
	h.walked = 100000.0
	h.max_life = 5000.0
	h.life = h.max_life
	for b in AudioServer.bus_count:
		if not str(AudioServer.get_bus_name(b)) in ["Master", "Effects", "Voices"]:
			AudioServer.set_bus_mute(b, true)
	await _wait(2.5)
	# (a knot of three skeletons four tiles before him, the rest of the floor put out of the picture)
	var pool: Array = []
	for o in M._monsters.list:
		if is_instance_valid(o) and not o.dead and not o.boss and not bool(o.def.get("ranged", false)):
			pool.append(o)
	pool.sort_custom(func(a, b): return a.world.distance_to(h.world) < b.world.distance_to(h.world))
	for o in pool.slice(3):
		o.world = Vector2(-400, -400)
		o.state = "sleep"
		o._place()
	var way := Vector2(1, 0)
	for k in 8:
		var d := Vector2.RIGHT.rotated(TAU * k / 8.0)
		var ok := true
		for j in range(1, 13):
			var q: Vector2 = h.world + d * (j * 0.5)
			if not M._monsters.clear(q.x, q.y, 0.45):
				ok = false
				break
		if ok:
			way = d
			break
	var side := Vector2(-way.y, way.x)
	var knot := [h.world + way * 4.6, h.world + way * 5.3 + side * 0.7, h.world + way * 5.3 - side * 0.7]
	var group: Array = []
	for k in mini(3, pool.size()):
		_hold(pool[k], knot[k])
		group.append(pool[k])
	h._turn(way)
	M._w_put(h, 0, "front", ["charging"])
	# (_w_put clears every slot first: the behind word put beside it by hand)
	var why: String = h.loadout.put(0, "behind", "charging")
	if why != "":
		print("FILMDBG behind would not go: ", why)
	h.loadout.refresh()
	await _wait(1.0)
	_cap("Punch of the Unstoppable: Charging lunges him in")
	for k in 4:
		if not h.kit.mv.is_empty() or not h.kit.queue.is_empty():
			break
		h.kit._press("tap", group[0].world)
		await M.get_tree().process_frame
	await _wait(0.9)
	_cap("Unstoppable 2 s: a knockback does not move him")
	h.knock(-way, 2.0)
	await _wait(0.5)
	_cap("A Chill does not slow him: he walks on at his own pace")
	h.chill(2.0, 0.6)
	h.auto_dir = Iso.to_screen(side.x, side.y).normalized()
	await _wait(0.7)
	h.auto_dir = Vector2.ZERO
	await _wait(0.9)
	_cap("2 s on, it is gone: the same knockback moves him")
	await _wait(0.4)
	h.knock(-way, 2.0)
	await _wait(1.6)
	_cap("END")
