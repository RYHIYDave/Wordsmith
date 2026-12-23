## THE WORM'S MOVES, one after another, in the running game (`--only=saltmoves --desert=1 --place=salt --phone=1266x585 --touch=1`): the
## wake, the burst, the opening, the arches, the breath, a blow on him, his death. With `--write-movie` it is the film; `--shots=<dir>
## --strip=<move>` keeps a picture every `--every=` frames (3) of one move, to be looked at one by one. The hero is walked by the
## check and is not hurt.
extends RefCounted

var main
var hero
var S
var W
var lean := Vector2.ZERO
var way := Vector2.ZERO
var dir := ""
var strip := ""
var every := 3
var n := 0
var shot := 0


func run(m, h, d: String) -> void:
	main = m
	hero = h
	dir = d
	S = main.salt
	if S == null:
		print("SALT MOVES WRONG: the switch is off (--desert=1 --place=salt)")
		return
	W = S.worm
	strip = main._arg("strip")
	if main._arg("every") != "":
		every = int(main._arg("every"))
	main.loot.taught = true
	hero.walked = 9999.0
	hero.unhurt = true
	for q in main._monsters.list:
		q.world = Vector2(8, 88)
	hero.world = Vector2(56, 56)
	hero.home = hero.world
	await main._wait(6.0)
	# (the horde is not in it: his moves are what is looked at)
	for q in main._monsters.list:
		q.visible = false
		q.process_mode = Node.PROCESS_MODE_DISABLED
	print("SALT MOVES FROM %d" % Engine.get_process_frames())
	for k in ["wake", "over", "gates", "breath", "death"]:
		if strip != "" and strip != k:
			continue
		print("SALT MOVE %s at %d" % [k, Engine.get_process_frames()])
		await call("_" + k)
	var most := 0
	print("SALT MOVES DONE")


## One frame goes by: the hero walking `way` (a way on the screen), the picture leaning where it is asked to.
func _go(t: float, w := Vector2.ZERO, to := Vector2.INF) -> void:
	if to != Vector2.INF:
		lean = to
	var frames := int(t * 30.0)
	for i in frames:
		hero.auto_dir = w
		hero.life = hero.max_life
		hero.lean = hero.lean.lerp(lean, 0.07).round() if hero.lean.distance_to(lean) > 8.0 else hero.lean.move_toward(lean, 1.0)
		var p: Array = W.pull()
		if not p.is_empty():
			var d: Vector2 = (p[0] - hero.world)
			if d.length() > 3.0:
				hero.world += d.normalized() * float(p[1]) / 30.0
		await main.get_tree().process_frame
		n += 1
		if strip != "" and n % every == 0:
			await RenderingServer.frame_post_draw
			main.get_viewport().get_texture().get_image().save_png("%s/%s_%03d.png" % [dir, strip, shot])
			shot += 1
	hero.auto_dir = Vector2.ZERO


func _wake() -> void:
	await _go(0.8, Vector2(-1, 0))
	W.wake(W.off(hero.world, 11.5, -2.5), 9.0, func(p): W.burst(p))
	await _go(1.6, Vector2(-1, 0.15), Vector2(70, 0))
	await _go(0.7, Vector2(-0.4, 1))
	hero.auto_roll = W.off(hero.world, -4.0, 1.5)
	await _go(0.9, Vector2(-1, 0.2), Vector2(70, -110))
	await _go(2.4, Vector2(-1, 0.3))
	await _go(0.6, Vector2.ZERO, Vector2.ZERO)


func _over() -> void:
	W.over(W.off(hero.world, 0.0, 0.0), 1)
	await _go(0.5, Vector2.ZERO, Vector2(20, -140))
	await _go(0.42, Vector2(-0.2, 1))
	await _go(1.2)
	hero.auto_roll = W.off(hero.world, -4.4, 1.2)
	await _go(1.2, Vector2(-1, 0.1))
	await _go(2.6, Vector2(-0.4, 0.2))
	await _go(0.5, Vector2.ZERO, Vector2.ZERO)


func _gates() -> void:
	W.gates(W.off(hero.world, 11.0, -5.2), 4, -1)
	await _go(1.5, Vector2(0.5, 0.0), Vector2(0, -110))
	await _go(1.2)
	# (in under one of him, and out again on the other side)
	await _go(1.6, Vector2(-0.12, -1))
	await _go(0.9, Vector2(-1, 0.0), Vector2(-40, -60))
	await _go(3.4, Vector2(0.4, 1.0))
	await _go(1.4, Vector2.ZERO, Vector2.ZERO)


func _breath() -> void:
	var at: Vector2 = W.off(hero.world, 0.5, -8.5)
	W.breath(at, -60.0, 60.0, 2.8)
	await _go(1.5, Vector2.ZERO, Vector2(0, -120))
	await _go(1.3, Vector2(0.3, 1))
	# (round the far end of him, behind the beam as it goes over)
	await _go(0.95, Vector2(-1, -0.25))
	await _go(1.45, Vector2(-0.65, -1))
	var h: Vector2 = W.off(at, -5.2, 3.4)
	for i in 34:
		var d: Vector2 = h - hero.world
		var s := Vector2((d.x - d.y) * 2.0, d.x + d.y)
		await _go(1.0 / 30.0, s.normalized() if d.length() > 0.7 else Vector2.ZERO)
	for i in 4:
		hero.auto_attack = true
		await _go(0.2)
		W.flinch()
		await _go(0.27)
	await _go(2.2, Vector2(-0.5, 1), Vector2.ZERO)


func _death() -> void:
	var at: Vector2 = W.off(hero.world, 0.6, -4.2)
	await _go(0.4, Vector2.ZERO, Vector2(20, -100))
	W.death(at)
	await _go(1.2, Vector2(0, 1))
	await _go(8.4, Vector2.ZERO, Vector2(10, -70))
