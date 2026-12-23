## THE FLOOD SPIRIT'S PICTURES (`--only=flood --flood=1 --desert=1 --place=canyon --shots=<dir> --phone=1266x585 --touch=1`), as the
## phone shows them in the storm, the camera drawn back as for every great boss (act1/stone.gd): its six poses.
##   --which=stand,drawn,...    only those
##   --film=1 [--which=slam,sweep,...]    IT MOVES: the fight played through, he driven by the game's own controls (with --write-movie)
extends RefCounted

const Spirit := preload("res://scripts/flood_spirit.gd")
const FAR := 270.0 / 330.0
const LEAN := Vector2(150, -150)
## pose, its yaw, where the hero stands (its room: x right, z toward the eye)
const STILLS := {
	"stand": ["stand", -0.35, Vector3(-4.4, 0, 3.6)],
	"drawn": ["drawn", -0.35, Vector3(-4.4, 0, 3.6)],
	"wave": ["fallen", 0.0, Vector3(-4.0, 0, 5.0)],
	"over": ["slam@1.42", -0.35, Vector3(-4.2, 0, 3.4)],
	"sweep": ["sweep@1.29", -0.5, Vector3(-3.6, 0, 5.0)],
	"spent": ["spent", -0.35, Vector3(-3.4, 0, 4.3)],
}

## (how far over its foot the picture looks)
const LIFT := {"stand": 125, "drawn": 180, "over": 165, "wave": 40, "sweep": 60, "spent": 20}


func run(main, hero, dir: String) -> void:
	var D = main.desert
	if D == null or not Spirit.FLOOD:
		print("FLOOD WRONG: a switch is off (--desert=1 --place=canyon --flood=1)")
		return
	main.loot.taught = true
	for m in main._monsters.list:
		m.world = Vector2(D.land["spots"]["bottle"][0], D.land["spots"]["bottle"][1])
	hero.walked = 9999.0
	D.dark = 1.0
	D.out = 1.0
	D.climb = 1.0
	await main._wait(3.0)
	print("FLOOD all the game holds before it: %.1f MB" % (RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_VIDEO_MEM_USED) / 1048576.0))
	var mem := RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_VIDEO_MEM_USED)
	var t0 := Time.get_ticks_msec()
	var s = Spirit.new()
	D.stands.get_parent().add_child(s)
	s.set_up(D, hero)
	await main._wait(0.4)
	for w in [["pictures", RenderingServer.RENDERING_INFO_TEXTURE_MEM_USED], ["shapes", RenderingServer.RENDERING_INFO_BUFFER_MEM_USED], ["all", RenderingServer.RENDERING_INFO_VIDEO_MEM_USED]]:
		print("FLOOD now %s: %.1f MB" % [w[0], RenderingServer.get_rendering_info(w[1]) / 1048576.0])
	print("FLOOD adds %.1f MB" % ((RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_VIDEO_MEM_USED) - mem) / 1048576.0))
	print("FLOOD made in %d ms (with 0.4 s waited)" % (Time.get_ticks_msec() - t0))
	hero._cam.zoom = Vector2(FAR, FAR)
	hero.world = s.world_of(Vector3(-4.4, 0, 3.6))
	hero.home = hero.world
	if main._arg("cost") == "1":
		await _cost(main, s)
		return
	if main._arg("film") == "1":
		await _film(main, hero, s, dir)
		return
	await main._wait(6.0 if main._arg("which") == "" else 3.0)
	var which: String = main._arg("which")
	for k in STILLS:
		if which != "" and not k in which.split(","):
			continue
		var p: Array = STILLS[k]
		hero.world = s.world_of(p[2])
		hero.home = hero.world
		hero.face = Vector2(0, -1)
		hero.lean = Vector2(-p[2].x * 45.25 * 0.8, -p[2].z * 22.6 - LIFT.get(k, 105))
		s.stop = -1.0
		s.act = ""
		s.held = p[0] if not "@" in p[0] else "stand"
		s.yaw = p[1]
		s.film = 0.0
		s.wave["h"] = 0.0
		D.climb = 1.0
		if k == "wave":
			s.wave = {"on": true, "z": -0.6, "h": 5.0, "curl": 1.0}
			s.film = 0.9
		elif k == "spent":
			s.film = 0.55
			s.dry = 1.0
		elif k == "drawn":
			D.climb = 0.35
		await main._wait(1.2)
		if "@" in p[0]:
			s.play(p[0].split("@")[0])
			s.stop = float(p[0].split("@")[1])
			await main._wait(s.stop + 0.1)
		hero.life = hero.max_life
		hero.lean = Vector2(-p[2].x * 45.25 * 0.8, -p[2].z * 22.6 - LIFT.get(k, 105))
		await main.get_tree().process_frame
		await main._snap_plain(dir + "/" + k + ".png")
		print("FLOOD %s" % k)
	print("FLOOD DONE")


# ------------------------------------------------------------------------------------------------------------------------- the film

var _m
var _h
var _s


## The picture holds the hall, and leans a third of the way after him.
func _look() -> void:
	var p: Vector3 = _s.room(_h.world)
	var here := Vector2(p.x * 45.25, p.z * 22.63)
	_h.lean = Vector2(here.x * 0.3 - 20.0, -108.0 + 36.0 * (smoothstep(2.0, 5.0, _s.t) if _s.act == "death" else 0.0) + here.y * 0.25) - here
	_h.life = maxf(_h.life, _h.max_life * 0.35)


## (each picture kept as the phone shows it, by the game's own count of pictures: the movie writer's are of another size; it gives the sound)
var _dir := ""


func _step() -> void:
	_look()
	await RenderingServer.frame_post_draw
	if _dir != "":
		_m.get_viewport().get_texture().get_image().save_jpg("%s/%05d.jpg" % [_dir, Engine.get_process_frames()], 0.96)
	await _m.get_tree().process_frame


func _still(secs: float) -> void:
	_let()
	var t: float = _s.now + secs
	while _s.now < t:
		await _step()


func _let() -> void:
	for a in ["move_left", "move_right", "move_up", "move_down"]:
		Input.action_release(a)


## He runs to a place in the hall (its own room), the game's stick held toward it; gives up after `most`.
func _run_to(at: Vector3, most := 3.0) -> void:
	var t: float = _s.now + most
	while _s.now < t:
		var p: Vector3 = _s.room(_h.world)
		var d := Vector2((at.x - p.x) * 2.0, at.z - p.z)
		if d.length() < 0.35:
			break
		d = d.normalized()
		_let()
		Input.action_press("move_right" if d.x > 0 else "move_left", absf(d.x))
		Input.action_press("move_down" if d.y > 0 else "move_up", absf(d.y))
		await _step()
	_let()


func _until(at: float) -> void:
	_let()
	while _s.act != "" and _s.t < at:
		await _step()


func _film(main, hero, s, dir: String) -> void:
	_m = main
	_h = hero
	_s = s
	hero.max_life = 1000.0
	hero.life = 1000.0
	var which: String = main._arg("which")
	var all := which == ""
	var on := func(k: String) -> bool: return all or k in which.split(",")
	hero.world = s.world_of(Vector3(-6.6, 0, 3.4) if all or which == "throw" else Vector3(-4.6, 0, 3.4))
	hero.home = hero.world
	s.tracks = true
	await _still(4.0)
	_dir = dir
	print("FLOOD its own small scene: %d draws, %d triangles" % [s._view.get_render_info(Viewport.RENDER_INFO_TYPE_VISIBLE, Viewport.RENDER_INFO_DRAW_CALLS_IN_FRAME), s._view.get_render_info(Viewport.RENDER_INFO_TYPE_VISIBLE, Viewport.RENDER_INFO_PRIMITIVES_IN_FRAME)])
	print("FLOOD FILM from frame %d" % Engine.get_process_frames())
	if on.call("stand"):
		await _still(1.2)
		await _run_to(Vector3(-4.2, 0, 3.9))
		await _still(1.6)
	if on.call("slam"):
		await _run_to(Vector3(-4.2, 0, 3.9))
		print("FLOOD slam at %d" % Engine.get_process_frames())
		s.play("slam")
		await _until(1.15)
		await _run_to(Vector3(-1.2, 0, 5.9), 0.85)
		await _until(2.0)
		await _run_to(Vector3(-0.6, 0, 4.4), 0.8)
		hero.face = Vector2(-0.7, -0.7)
		hero.auto_attack = true
		await _still(0.25)
		s.hit_at(Vector3(-0.3, 3.4, 2.0))
		s.play("hurt")
		await _still(1.0)
		hero.auto_attack = false
		await _still(0.5)
	if on.call("sweep"):
		await _run_to(Vector3(-3.4, 0, 4.4))
		print("FLOOD sweep at %d" % Engine.get_process_frames())
		s.play("sweep")
		await _until(3.3)
	if on.call("wave"):
		print("FLOOD wave at %d" % Engine.get_process_frames())
		s.play("wave")
		await _until(2.9)
		await _run_to(Vector3(-4.0, 0, 3.6), 2.6)
		while s.act == "wave":
			await _step()
		await _run_to(Vector3(-2.2, 0, 4.3), 1.2)
		hero.face = Vector2(0.7, -0.7)
		for i in 3:
			hero.auto_attack = true
			await _still(0.3)
			s.hit_at((s._part["skull"] as Node3D).position + Vector3(-0.3, 0, 0.6))
			await _still(0.25)
		hero.auto_attack = false
		while s.act != "":
			await _step()
	if on.call("throw"):
		await _run_to(Vector3(-7.4, 0, 1.4))
		print("FLOOD throw at %d" % Engine.get_process_frames())
		s.play("throw")
		await _until(1.72)
		await _run_to(Vector3(-5.6, 0, 5.2), 0.9)
		while s.act != "":
			await _step()
	if on.call("death"):
		await _run_to(Vector3(-4.6, 0, 4.4))
		print("FLOOD death at %d" % Engine.get_process_frames())
		s.hit_at(Vector3(-0.4, 4.0, 1.8), true)
		s.play("death")
		await _until(11.6)
	print("FLOOD DONE at %d" % Engine.get_process_frames())


## WHAT IT COSTS (`--cost=1`): milliseconds a picture with it and without it, on this machine; its script's own share; triangles.
func _cost(main, s) -> void:
	s.held = ""
	for k in ["standing", "in the wave"]:
		if k != "standing":
			s.held = "fallen"
			s.film = 0.9
			s.wave = {"on": true, "z": 0.0, "h": 5.0, "curl": 1.0}
		await main._wait(1.0)
		var on := await _pace(main)
		var own := Time.get_ticks_usec()
		for i in 60:
			s._solve(1.0 / 60.0)
		own = Time.get_ticks_usec() - own
		var tri: int = s._view.get_render_info(Viewport.RENDER_INFO_TYPE_VISIBLE, Viewport.RENDER_INFO_PRIMITIVES_IN_FRAME)
		var calls: int = s._view.get_render_info(Viewport.RENDER_INFO_TYPE_VISIBLE, Viewport.RENDER_INFO_DRAW_CALLS_IN_FRAME)
		s.process_mode = Node.PROCESS_MODE_DISABLED
		s._view.render_target_update_mode = SubViewport.UPDATE_DISABLED
		s._near.render_target_update_mode = SubViewport.UPDATE_DISABLED
		for n in [s._lay, s._near_lay, s._floor]:
			n.visible = false
		var off := await _pace(main)
		s.process_mode = Node.PROCESS_MODE_INHERIT
		s._view.render_target_update_mode = SubViewport.UPDATE_ALWAYS
		for n in [s._lay, s._near_lay, s._floor]:
			n.visible = true
		print("FLOOD COST %s: %.1f ms a picture with it, %.1f without: %.1f its own, of them %.2f its script; %d triangles, %d draws, into %d x %d" % [k, on, off, on - off, own / 60000.0, tri, calls, s._view.size.x, s._view.size.y])
	print("FLOOD DONE")


func _pace(main) -> float:
	for i in 5:
		await main.get_tree().process_frame
	var t0 := Time.get_ticks_usec()
	for i in 60:
		await main.get_tree().process_frame
	return (Time.get_ticks_usec() - t0) / 60000.0
