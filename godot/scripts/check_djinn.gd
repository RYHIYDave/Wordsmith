## THE FIRE DJINN'S PICTURES (`--only=djinn --djinn=1 --place=oasis --shots=<dir> --phone=1266x585 --touch=1`): six moments of him in the
## square, the hero before him; `--film=1`: every move of his, one after another, to his death (tools/djinn_film.sh).
extends RefCounted

const Djinn := preload("res://scripts/djinn.gd")
const Iso := preload("res://scripts/iso.gd")
var main
var hero
var D
var dir := ""
var A := Vector2.ZERO


## The hero stands so many dots from the arena's middle, facing so.
func put(p: Vector2, look := Vector2(1, 0)) -> void:
	hero.world = Iso.to_world(A + p)
	hero.home = hero.world
	hero.face = Iso.to_world(look).normalized()


## The eye held inside the arena's picture, high enough to see all of him.
func eye(low: float) -> void:
	var c: Camera2D = hero._cam
	c.limit_left = int(A.x - 720)
	c.limit_right = int(A.x + 720)
	c.limit_top = int(A.y - 400)
	c.limit_bottom = int(A.y + low)


func shot(name: String) -> void:
	await RenderingServer.frame_post_draw
	main.get_viewport().get_texture().get_image().save_png(dir + "/" + name + ".png")
	print("DJINN %s: %d draw calls, %.1f MB of pictures" % [name, RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_DRAW_CALLS_IN_FRAME), RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TEXTURE_MEM_USED) / 1e6])


func till(at: float) -> void:
	while D.at < at:
		await main.get_tree().process_frame


func run(m, h, d: String) -> void:
	main = m
	hero = h
	dir = d
	if main.oasis == null or not Djinn.DJINN:
		print("DJINN WRONG: the switch is off (--djinn=1 --place=oasis)")
		return
	main.loot.taught = true
	hero.walked = 9999.0
	A = main.oasis.arena
	for q in main._monsters.list:
		q.held_in = true
	D = Djinn.new()
	D.begin(main, hero, main.oasis)
	put(Vector2(-60, 170))
	eye(330)
	await main._wait(6.0)
	if main._arg("film") == "1":
		await load("res://scripts/check_djinn_film.gd").new().run(self)
		return
	await stills()
	print("DJINN DONE")


func stills() -> void:
	hero.life = hero.max_life
	await shot("1_stands")
	# (2) out of the fire before the hero
	D.go_to(D.doors[0], 0.5)
	put(Vector2(-40, 215), Vector2(-1, -0.6))
	while D.move != "burst":
		await main.get_tree().process_frame
	await till(7.0)
	await shot("2_comes_out")
	await D.done("burst")
	# (4) both fists, from the same fire
	put(Vector2(-95, 212), Vector2(-1, -0.5))
	hero.life = hero.max_life
	D.face(D.position + Vector2(100, 0))
	await main._wait(0.6)
	eye(212)
	D.play("fists")
	await till(24.9)
	await shot("4_fists")
	eye(330)
	await till(28.0)
	await shot("4b_landed")
	await D.done("fists")
	hero.life = hero.max_life
	# (3) the stall over his head, out of his lamp
	put(Vector2(-70, 118), Vector2(1, 0.2))
	D.stand_at(D.HEAP, null)
	D.side = 1.0
	eye(205)
	await main._wait(1.0)
	D.aim = A + Vector2(-350, 190)
	D.play("throw")
	await till(31.0)
	await shot("3_heaves")
	await till(47.0)
	await shot("3b_thrown")
	await D.done("throw")
	eye(330)
	# (5) the breath down the street
	D.go_to(D.doors[2], 0.3)
	put(Vector2(-60, 200), Vector2(1, -0.3))
	while D.move != "burst":
		await main.get_tree().process_frame
	await D.done("burst")
	D.aim = Iso.to_screen(hero.world.x, hero.world.y) + Vector2(0, -50)
	D.play("draw", "blow")
	await D.done("draw")
	await main._wait(0.7)
	await shot("5_breathes")
	D.play("unblow")
	hero.life = hero.max_life
	await D.done("unblow")
	# (6) burnt low
	put(Vector2(180, 225), Vector2(1, -0.5))
	D.fire_to = 0.0
	D.home_fire.to = 0.35
	D.play("fall", "low")
	await main._wait(3.0)
	await shot("6_burnt_low")
