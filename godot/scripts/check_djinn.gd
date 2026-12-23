## THE FIRE DJINN IN HIS TOWN (`--only=djinn --desert=1 --place=town|town_n1|town_n2 --shots=<dir> --phone=1266x585 --touch=1`): moments of him in
## the square, the hero before him; `--fight=careful`: a fight (check_djinn_fight.gd), `--film=1` with it for its film (tools/djinn_film.sh).
extends RefCounted

const Djinn := preload("res://scripts/djinn.gd")
const Iso := preload("res://scripts/iso.gd")
var main
var hero
var D
var P = null
## (for check_desert.gd: him; and a whole fight whatever is asked)
var boss = null
var dir := ""
var A := Vector2.ZERO


## The hero stands so many dots from the arena's middle, facing so.
func put(p: Vector2, look := Vector2(1, 0)) -> void:
	hero.world = Iso.to_world(A + p)
	hero.home = hero.world
	hero.face = Iso.to_world(look).normalized()


func shot(name: String) -> void:
	await RenderingServer.frame_post_draw
	var cv: Transform2D = main.get_viewport().get_canvas_transform()
	print("DJINN eye: zoom %.2f, view %s, the hero at %s, his head at %s, held to %s..%s" % [hero._cam.zoom.x, main.get_viewport().get_visible_rect().size, cv * hero.position, cv * (D.position + D.joint(2)), hero._cam.limit_top, hero._cam.limit_bottom])
	main.get_viewport().get_texture().get_image().save_png(dir + "/" + name + ".png")
	print("DJINN %s: %d draw calls, %.1f MB of pictures" % [name, RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_DRAW_CALLS_IN_FRAME), RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TEXTURE_MEM_USED) / 1e6])


func run(m, h, d: String) -> void:
	main = m
	hero = h
	dir = d
	P = main._place.get_node_or_null("DjinnPlace") if main._place != null else null
	if P == null:
		print("DJINN WRONG: he is not here (--desert=1 --place=town; --djinn=0 leaves him out)")
		return
	boss = P.m
	var whole: bool = main._arg("only") == "desert"
	main.loot.taught = true
	hero.walked = 9999.0
	A = P.arena
	P.held = true
	var B = null
	if main._arg("fight") != "" or whole:
		B = load("res://scripts/check_djinn_fight.gd").new()
		B.begin(self)
	print("DJINN lies in %s: the lamp at %s, his life %d, asleep: %s, hidden from blows: %s" % [main.dir_of("oasis_town").get_file(), P.end, P.m.life, P.m.state == "sleep", not P.m.h2.reachable(P.m)])
	if main._arg("still") == "again":
		# (the hero falls and fights again: the floor lays him anew, as main.gd _retry_wake does; everything of the first fight gone)
		hero.unhurt = true
		put(Vector2(-60, 250))
		P.meet()
		await main._wait(6.0)
		var n0: int = P.stands.get_child_count()
		main._monsters.take_off(P.m)
		main._doors._met = false
		main._monsters.remake(main._monsters.boss_recs.filter(func(r): return r["m"]["kind"] == "djinn")[0])
		await main._wait(0.6)
		print("DJINN again: his body gone %s, asleep %s, whole life %s, %d jars whole, %d things fewer in the square, the light off %s" % [P.D == null, P.m.state == "sleep", P.m.life == P.m.max_life, P.jars.filter(func(j): return int(j["prop"]["state"]) == 0).size(),
			n0 - P.stands.get_child_count(), P.town.lit.all(func(q): return not q.get_shader_parameter("shine"))])
		P.held = true
		P.meet()
		await main._wait(6.0)
		print("DJINN again: he fights %s, out of %d fires" % [P.F != null and P.F.st != "lamp", P.D.doors.size()])
		print("DJINN DONE")
		return
	if main._arg("still") == "draws":
		await draws()
		return
	if main._arg("still") == "entrance":
		await entrance()
		return
	if main._arg("still") == "before":
		hero.world = P.end + Vector2(3.2, 4.4)
		hero._place()
		await main._wait(3.0)
		main.get_viewport().get_texture().get_image().save_png(dir + "/before.png")
		return
	print("DJINN the square without him: %d draw calls" % RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_DRAW_CALLS_IN_FRAME))
	put(Vector2(-60, 250))
	hero.unhurt = true
	if B != null and preload("res://scripts/boss_cine.gd").takes(P.m):
		# (his entrance on: the fight begins out of it, as the game has it; begun here beside it he would be fought twice at once)
		P.held = false
		var way: Vector2 = (P.end - hero.world).normalized()
		for i in 1200:
			if P.F != null:
				break
			if P.m.cine == null and i < 200:
				hero.world += way * 0.06
			await main.get_tree().process_frame
		if P.F == null:
			print("DJINN WRONG: his entrance does not come to his fight")
			P.meet()
	else:
		await main._wait(4.0 if B != null else 6.0)
		P.meet()
	D = P.D
	if B != null:
		await B.run(self)
	else:
		await stills()
	print("DJINN DONE")


## The pictures of the fight's parts, each set up by itself.
func stills() -> void:
	var F = P.F
	hero.unhurt = true
	if main._arg("still") == "fists":
		await main._wait(3.4)
		for k in 7:
			F.set_process(false)
			await till_move("fists", 0.0) if k else D.play("fists")
			await till_move("fists", 23.0 + k)
			await shot("f%d" % k)
		return
	if main._arg("still") == "call":
		F.st = "sink"
		D.body.visible = false
		F.m.life = F.m.max_life * float(main._arg("life") if main._arg("life") != "" else "0.8")
		F.hurt(1.0)
		await main._wait(1.6)
		for k in 6:
			await shot("c%d" % k)
			await main._wait(0.42)
		await main._wait(6.5)
		await shot("d_after")
		return
	await main._wait(1.2)
	await shot("1_lamp")
	put(Vector2(-60, 250))
	while F.st != "warn":
		await main.get_tree().process_frame
	await main._wait(0.55)
	await shot("2_warns")
	for a in ["fists", "draw", "throw"]:
		while F.st != "burst":
			await main.get_tree().process_frame
		var side := 1.0 if D.position.x < A.x else -1.0
		put(D.position - A + Vector2(side * 110, 70) if a == "fists" else D.position - A + Vector2(side * 240, 130), Vector2(-side, -0.4))
		F.force = a
		while F.st != "tell":
			await main.get_tree().process_frame
		if a == "throw":
			await till_move("throw", 33.0)
			await shot("5_heaves")
			await till_move("stand", 0.0)
			await shot("5b_lands")
		elif a == "fists":
			await till_move("fists", 21.0)
			await shot("3_fists_up")
			await till_move("fists", 26.0)
			await shot("3b_fists_fly")
			await till_move("fists", 29.5)
			await shot("3c_landed")
		else:
			await till_move("draw", 19.0)
			await shot("4_draws")
			await till_move("blow", 6.0)
			await shot("4b_breathes")
		F.acts.resize(mini(1, F.acts.size()))
		while F.st == "act" or F.st == "tell" or F.st == "open":
			await main.get_tree().process_frame
	# the water: he in the fire on the left, the hero beyond the jar
	while F.st != "sink":
		await main.get_tree().process_frame
	put(Vector2(-215, 42), Vector2(-1, 0.4))
	for i in range(1, D.doors.size()):
		D.doors[i].wet = 6.0
	while F.st != "tell":
		await main.get_tree().process_frame
	hero.props.strike(Vector2(F.jars[0]["prop"]["x"], F.jars[0]["prop"]["y"]), 0.3)
	await main._wait(0.2)
	await shot("6_water")
	await main._wait(0.3)
	await shot("6b_steam")
	await main._wait(1.8)
	await shot("6c_low")
	F.hurt(1.0)
	F.m.life = F.m.max_life * 0.29
	F.hurt(1.0)
	while F.st != "burst" or F.ghost == null:
		F.jars = F.jars
		await main.get_tree().process_frame
	await main._wait(0.6)
	await shot("7_two")
	await main._wait(6.0)
	await shot("8_ring")


func till_move(mv: String, at: float) -> void:
	var n := 0
	while (D.move != mv or D.at < at) and n < 400:
		n += 1
		await main.get_tree().process_frame


## HIS ENTRANCE'S POSES (`--still=entrance --djinnintro=1`): the hero walks into the square as the game has it; pictures at the moments asked
## (`--at=1.6,4.2,...`), and the tenth second of his fight.
func entrance() -> void:
	P.held = false
	load("res://scripts/boss_cine.gd").HERO_BAR_OFF = true
	main._touch.on = true
	hero.unhurt = true
	# (`--from=x,y`: from where he comes, dots from the square's middle)
	var from := main._arg("from").split(",") as PackedStringArray
	hero.world = Iso.to_world(A + (Vector2(float(from[0]), float(from[1])) if from.size() == 2 else Vector2(-330, 250)))
	hero.home = hero.world
	await main._wait(4.0)
	var way: Vector2 = (P.end - hero.world).normalized()
	var n := 0
	while P.m.cine == null and n < 200:
		n += 1
		hero.world += way * 0.06
		await main.get_tree().process_frame
	if P.m.cine == null:
		print("DJINN WRONG: no entrance began")
		return
	var c = P.m.cine
	for q in (main._arg("at") if main._arg("at") != "" else "1.6,4.75,6.35,7.95").split(","):
		while is_instance_valid(c) and c.t < float(q):
			await main.get_tree().process_frame
		await RenderingServer.frame_post_draw
		main.get_viewport().get_texture().get_image().save_png(dir + "/e_%05.2f.png" % float(q))
		print("DJINN the hero at %s" % (Iso.to_screen(hero.world.x, hero.world.y) - A).round())
		print("DJINN entrance at %.2f: %d draw calls, %.1f MB of pictures" % [c.t, RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_DRAW_CALLS_IN_FRAME), RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TEXTURE_MEM_USED) / 1e6])
	while P.F == null:
		await main.get_tree().process_frame
	print("DJINN the fight has begun")
	# (`--life=0.8`: and the first call of the lanterns after it, the burnt strings lying on the stones)
	if main._arg("life") != "":
		P.F.m.life = P.F.m.max_life * float(main._arg("life"))
		while P.F.st != "call":
			await main.get_tree().process_frame
		for k in 6:
			await main._wait(0.55)
			await RenderingServer.frame_post_draw
			main.get_viewport().get_texture().get_image().save_png(dir + "/e_call%d.png" % k)
		print("DJINN DONE")
		return
	while P.F.clock < 9.5 or P.F.st != "act" or P.D.at < 12.0 or P.D.at > 22.0:
		await main.get_tree().process_frame
	await RenderingServer.frame_post_draw
	main.get_viewport().get_texture().get_image().save_png(dir + "/e_fight10.png")
	print("DJINN DONE")


## WHERE THE DRAWINGS GO (`--still=draws`): the square at his fight's distance without him, with him, and with each kind of thing of his out of sight.
func draws() -> void:
	var tell := func(what: String) -> void:
		var most := 0
		for i in 20:
			await RenderingServer.frame_post_draw
			most = maxi(most, int(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_DRAW_CALLS_IN_FRAME)))
		print("DJINN draws %4d %s" % [most, what])
	hero.unhurt = true
	put(Vector2(-60, 250))
	await main._wait(3.0)
	await tell.call("the square, the hero's own camera")
	hero._cam.zoom = Vector2.ONE * 0.66
	await main._wait(2.0)
	await tell.call("the square at 0.66")
	# (its stands gathered into a few drawings: the same picture, dot for dot)
	P.town.set_process(false)
	for k in 2:
		main.get_tree().paused = true
		if k:
			P.town.gather(P.room)
			await tell.call("the square at 0.66, gathered")
		await RenderingServer.frame_post_draw
		main.get_viewport().get_texture().get_image().save_png(dir + "/square%d.png" % k)
	main.get_tree().paused = false
	P.town.set_process(true)
	P.meet()
	D = P.D
	var F = P.F
	await main._wait(3.0)
	await tell.call("he in the first part")
	F.phase = 3
	F._phase(3)
	F.shrink = 0.83
	await main._wait(5.0)
	await tell.call("under 30%")
	# (the most of all: two strings coming down in the ring of fire, eight stalls burning)
	F.m.life = F.m.max_life * 0.2
	F.hurt(1.0)
	F.called = 3
	var most := 0
	var secs := 0.0
	while secs < 14.0:
		await RenderingServer.frame_post_draw
		secs += main.get_process_delta_time()
		most = maxi(most, int(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_DRAW_CALLS_IN_FRAME)))
	print("DJINN draws %4d the most in 14 s under 20%%, the call of the lanterns among them (%d calls)" % [most, F.tally.get("call", 0)])
	var parts := {"fires": func(on): for b in D.doors + D.burning + F.gates + F.ring: b.visible = on; b.front.visible = on,
		"jars": func(on): for j in P.jars: j["n"].visible = on,
		"him": func(on): D.visible = on,
		"air": func(on): D.air.visible = on,
		"the town's slices": func(on): for k in P.town._blocks: for n in P.town._blocks[k]["nodes"]: n.visible = on}
	for k in parts:
		parts[k].call(false)
		await tell.call("without " + k)
		parts[k].call(true)
	print("DJINN DONE")
