## THE FIRE DJINN'S FILM (check_djinn.gd --film=1; tools/djinn_film.sh): every move of his in the game, the hero running and striking of
## his own strength (his real run, his real swing). It is a film, not a fight: what comes next is written here.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
var C
var D
var hero
var main
var A := Vector2.ZERO
var low := 330.0
var low_to := 330.0
var pace := 0.07
var goal := Vector2.INF


func at() -> Vector2:
	return Iso.to_screen(hero.world.x, hero.world.y) - A


## every frame of the film: he runs to where he is sent; the eye goes up and down gently; he is kept alive
func _tick() -> void:
	low = lerpf(low, low_to, pace)
	C.eye(low)
	hero.life = hero.max_life
	var d := (goal - at()) if goal != Vector2.INF else Vector2.ZERO
	if d.length() < 12.0:
		goal = Vector2.INF
		d = Vector2.ZERO
	for k in [["move_left", -d.x], ["move_right", d.x], ["move_up", -d.y * 1.4], ["move_down", d.y * 1.4]]:
		if d != Vector2.ZERO and k[1] > d.length() * 0.38:
			Input.action_press(k[0])
		else:
			Input.action_release(k[0])


func _keep() -> void:
	main.get_viewport().get_texture().get_image().save_jpg(C.dir + "/film/f%06d.jpg" % Engine.get_process_frames(), 0.96)


func secs(s: float) -> void:
	await main.get_tree().create_timer(s).timeout


func cut(name: String) -> void:
	print("DJINN FILM %.2f %s" % [Engine.get_process_frames() / 30.0 - t0, name])


var t0 := 0.0


## The hero strikes at him: his real swing, and the djinn's answer to it.
func hits(n: int, answer := true) -> void:
	for i in n:
		hero.face = Iso.to_world(D.position + Vector2(0, 20) - Iso.to_screen(hero.world.x, hero.world.y)).normalized()
		hero.auto_attack = true
		await secs(0.12)
		hero.auto_attack = false
		await secs(0.14)
		D._hit = 0.12
		D._say("hit", 2.0)
		for k in 14:
			D.before.spark(D.joint(3) * 0.4 + (Iso.to_screen(hero.world.x, hero.world.y) - D.position) * 0.6 + Vector2(0, -50), Vector2(randf_range(-260, 260), randf_range(-320, 40)), 0.6)
		if answer and i == n - 1:
			D.struck()
		await secs(0.24)


func run(c) -> void:
	C = c
	D = c.D
	hero = c.hero
	main = c.main
	A = c.A
	main.get_tree().process_frame.connect(_tick)
	# (the pictures one by one, at the phone's size: Godot's own film, for the sound, is the size of the game's window)
	DirAccess.make_dir_recursive_absolute(C.dir + "/film")
	RenderingServer.frame_post_draw.connect(_keep)
	t0 = Engine.get_process_frames() / 30.0
	print("DJINN FILM FROM %d" % Engine.get_process_frames())
	cut("stands")
	C.put(Vector2(-120, 190))
	await secs(2.4)
	cut("laughs")
	D._say("stoker_roar", 1.0)
	D.play("laugh", "laugh")
	await secs(1.55)
	D.play("stand")
	await secs(0.35)
	cut("sinks, bursts out")
	goal = Vector2(-20, 176)
	low_to = 244.0
	await D.go_to(D.doors[0], 0.8)
	cut("fists")
	D.face(A + Vector2(200, 200))
	# (the eye goes up with his fists, and comes down with them)
	low_to = 204.0
	pace = 0.12
	D.play("fists")
	await secs(0.3)
	goal = Vector2(-112, 206)
	await C.till(25.0)
	pace = 0.45
	low_to = 318.0
	await D.done("fists")
	pace = 0.07
	cut("hurt")
	goal = Vector2(-130, 150)
	await secs(0.5)
	await hits(3)
	await secs(0.5)
	cut("the breath")
	goal = Vector2(-150, 176)
	low_to = 232.0
	await D.go_to(D.doors[2], 0.7)
	low_to = 300.0
	D.aim = A + Vector2(-190, 196)
	D.play("draw", "blow")
	await secs(0.45)
	goal = Vector2(-30, 236)
	await secs(1.9)
	D.play("unblow")
	await D.done("unblow")
	await secs(0.2)
	cut("the throw")
	low_to = 256.0
	goal = Vector2(-262, 176)
	await D.go_to(D.doors[3], 0.7)
	D.face(A + Vector2(-400, 150))
	D.aim = A + Vector2(-318, 186)
	D.play("throw", "fall")
	await secs(0.95)
	goal = Vector2(-120, 206)
	low_to = 250.0
	while D.move == "throw":
		await main.get_tree().process_frame
	cut("burnt low")
	D.next = "low"
	D.fire_to = 0.0
	D.home_fire.to = 0.3
	low_to = 315.0
	await secs(0.9)
	goal = Vector2(30, 226)
	await secs(1.0)
	await hits(5, false)
	await secs(0.7)
	cut("rises")
	D.fire_to = 1.0
	D.home_fire.to = 1.0
	D.play("rise")
	goal = Vector2(-120, 236)
	await D.done("rise")
	cut("out of the stall he threw")
	await D.go_to(D.doors[D.doors.size() - 1], 0.7)
	D.face(A + Vector2(100, 200))
	await secs(0.3)
	await hits(2)
	await secs(0.4)
	cut("back to his lamp")
	goal = Vector2(40, 236)
	low_to = 285.0
	D.play("sink", "sink")
	while D.body.visible:
		await main.get_tree().process_frame
	await secs(0.35)
	D.stand_at(D.HEAP, null)
	D.side = 1.0
	D.body.visible = true
	D.play("burst")
	await D.done("burst")
	await secs(0.5)
	cut("the death")
	goal = Vector2(-40, 214)
	low_to = 270.0
	# (once he is torn down the eye goes down with him, to the lamp)
	D.mark.connect(func(k): if k == "claw": low_to = 326.0)
	await D.die()
	low_to = 330.0
	cut("the lamp at rest")
	await secs(2.6)
	main.get_tree().process_frame.disconnect(_tick)
	RenderingServer.frame_post_draw.disconnect(_keep)
	print("DJINN FILM TO %d" % Engine.get_process_frames())
	print("DJINN DONE")
