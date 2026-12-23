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
	"flood": ["fallen", 0.0, Vector3(-0.75, 0, 3.8)],
	"over": ["slam@1.42", -0.35, Vector3(-4.2, 0, 3.4)],
	"sweep": ["sweep@1.29", -0.5, Vector3(-3.6, 0, 5.0)],
	"spent": ["spent", -0.35, Vector3(-3.4, 0, 4.3)],
}

## (how far over its foot the picture looks)
const LIFT := {"stand": 125, "drawn": 180, "over": 165, "flood": 40, "sweep": 60, "spent": 20}


func run(main, hero, dir: String) -> void:
	if main._arg("cost") == "eye":
		await _cost_eye(main, hero)
		return
	var D = main.desert
	if D == null or not Spirit.FLOOD:
		print("FLOOD WRONG: a switch is off (--desert=1 --place=canyon --flood=1)")
		return
	main.loot.taught = true
	for m in main._monsters.list:
		if m.kind != "flood":
			m.world = Vector2(D.land["spots"]["bottle"][0], D.land["spots"]["bottle"][1])
	hero.walked = 9999.0
	if main._arg("fight") == "1" or main._arg("only") == "desert":
		await _fight(main, hero, D, dir)
		return
	# (the pictures and the film call its moves themselves: the one that fights sent away)
	for m in main._monsters.list.duplicate():
		if m.kind == "flood":
			m.h2.spirit.queue_free()
			main._monsters.list.erase(m)
			m.queue_free()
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
		s.flood["h"] = 0.0
		D.climb = 1.0
		if k == "flood":
			s.flood = {"on": true, "x": 3.0, "h": 1.0, "long": 9.5, "stay": true}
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
## (the one that is fought: check_desert.gd asks whether it is dead)
var boss = null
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
var _every := 1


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
	if on.call("floods"):
		print("FLOOD floods at %d" % Engine.get_process_frames())
		s.pour(3, false, false)
		await _run_to(Vector3(-0.6, 0, 3.8), 3.0)
		while not s.series.is_empty():
			await _step()
		await _run_to(Vector3(-2.2, 0, 4.3), 1.6)
		while s.act != "":
			await _step()
	if which == "tree":
		# (the last flood of the second time, he behind a stone)
		hero.world = s.world_of(Vector3(-0.9, 0, 3.75))
		await _still(0.3)
		print("FLOOD tree at %d" % Engine.get_process_frames())
		s.pour(1, false, true)
		while not s.series.is_empty():
			await _step()
		await _still(1.5)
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
			s.flood = {"on": true, "x": 3.0, "h": 1.0, "long": 9.5, "stay": true}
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


# ------------------------------------------------------------------------------------------------------------------------- the fight
## THE FIGHT PLAYED BY A TEST HERO (`--fight=1 [--cls=warrior] [--player=good|careless] [--seed=1] [--frames=<one in so many kept>]`): the level select's of floor
## 20 (assets/loot/trials.json), as check_boss_profile.gd's players: CARELESS goes at it and never minds a warning; GOOD sees each a
## quarter of a second after it shows, walks out of it the shortest way, leaps if he cannot be out in time, stands in a stone's lee when
## the floor runs dry, and strikes when nothing is coming. A flask under 35% of his life. With no window it runs in seconds.
const Save := preload("res://scripts/save.gd")
const REACT := 0.25


func _fight(main, hero, D, dir: String) -> void:
	_m = main
	_h = hero
	seed(int(main._arg("seed")) if main._arg("seed") != "" else 1)
	var cls: String = main._arg("cls") if main._arg("cls") != "" else "warrior"
	var good: bool = main._arg("player") != "careless"
	main.set_class(cls, true)
	Save.restore_run(main, main.trial_run(cls, 20))
	main.loot.derive()
	D = main.desert
	for m in main._monsters.list.duplicate():
		if m.kind != "flood":
			main._monsters.list.erase(m)
			m.queue_free()
	boss = main._monsters.list[0] if not main._monsters.list.is_empty() else null
	if boss == null:
		print("FLOOD WRONG: no boss laid")
		return
	D.dark = 0.0
	D.out = 0.0
	D.climb = 0.0
	hero.max_life = hero.max_life
	hero.life = hero.max_life
	hero.barrier = hero.max_barrier
	var c := Vector2(D.land["hall"]["x"], D.land["hall"]["y"])
	# (set down in the mouth of the hall, once the game has him in hand)
	for i in 40:
		await main.get_tree().process_frame
	for u in [-9.6, -9.0, -8.4, -7.8]:
		var w := c + Vector2(u + 1.4, 1.4 - u) / sqrt(2.0)
		if main.map.fits(w.x, w.y, 0.4):
			hero.world = w
			break
	hero.home = hero.world
	for i in 10:
		await main.get_tree().process_frame
	print("FLOOD he stands %.1f from the middle" % hero.world.distance_to(c))
	# (as check_boss_profile.gd's: he can be hurt, and no luck of his turns a blow)
	hero.unhurt = false
	hero.stats["dodge"] = 0.0
	hero.stats["block_chance"] = 0.0
	hero.life = hero.max_life
	hero.barrier = hero.max_barrier
	_dir = dir if main._arg("frames") != "" else ""
	_every = maxi(1, int(main._arg("frames")))
	if main._arg("cost") == "fight":
		while hero.world.distance_to(boss.world) > 6.5:
			_go(-boss.h2.spirit.room(hero.world))
			await main.get_tree().process_frame
		_let()
		hero.unhurt = true
		await main._wait(9.0)
		print("FLOOD COST the flood spirit fighting: %.1f ms a picture, all of the game" % await _long(main))
		return
	print("FLOOD FIGHT %s %s: life %.0f, barrier %.0f; it %.0f; from frame %d" % [cls, "good" if good else "careless", hero.max_life, hero.max_barrier, boss.max_life, Engine.get_process_frames()])
	var t := 0.0
	var flasks := 0
	var seen := {}
	var least: float = 1.0
	var phase_at := {}
	var ranged: bool = cls in ["ranger", "mage", "warlock", "tinkerer"]
	while t < 260.0 and hero.alive and not boss.dead:
		if _dir != "" and Engine.get_process_frames() % _every == 0:
			await RenderingServer.frame_post_draw
			main.get_viewport().get_texture().get_image().save_jpg("%s/%05d.jpg" % [_dir, Engine.get_process_frames()], 0.9)
		await main.get_tree().process_frame
		var dt: float = 1.0 / 30.0
		t += dt
		_let()
		hero.auto_attack = false
		var F = boss.h2
		var s = F.spirit
		if s == null:
			if t > 6.0:
				print("FLOOD WRONG: it does not begin: state %s, waits %s, h2 %s, paused %s, listed %s, he %.1f off, his act '%s'" % [boss.state, boss.waits, boss.h2 != null, main.get_tree().paused, main._monsters.list.has(boss), hero.world.distance_to(boss.world), hero._act])
				return
			_go(Vector3(1, 0, -0.2))
			continue
		_s = s
		# (not begun: he goes in till it is)
		if F.staged():
			# (its entrance: he is struck again and again, and nothing may come of it)
			if not seen.has("held"):
				seen["held"] = t
				seen["life"] = hero.life + hero.barrier
			hero.hurt(200.0)
			seen["let"] = t
			seen["bar"] = bool(seen.get("bar", true)) and (hero.bar_off or t - float(seen["held"]) < 0.1)
			seen["safe"] = hero.scene_on and is_equal_approx(hero.life + hero.barrier, seen["life"]) and bool(seen.get("safe", true))
			continue
		elif seen.has("held") and not seen.has("said"):
			seen["said"] = true
			print("FLOOD ENTRANCE %.1f s; struck all through it, %s; his bar %s, and back %s" % [seen["let"] - seen["held"], "nothing hurt him" if seen["safe"] else "WRONG: HE WAS HURT OR LET GO", "away" if seen["bar"] else "WRONG: SHOWN", not hero.bar_off])
		if F.t <= 0.0:
			if t > 12.0:
				print("FLOOD WRONG: it does not begin, he %.1f off" % hero.world.distance_to(boss.world))
				return
			_go(-s.room(hero.world))
			continue
		if not phase_at.has(F.phase):
			phase_at[F.phase] = t
			print("FLOOD phase %d at %.1f s, frame %d, it %.0f%%, he %.0f%%" % [F.phase, t, Engine.get_process_frames(), 100.0 * boss.life / boss.max_life, 100.0 * hero.life / hero.max_life])
		least = minf(least, hero.life / hero.max_life)
		if hero.life < hero.max_life * 0.35 and main.loot.potions > 0:
			main.loot.drink()
			flasks += 1
		var p: Vector3 = s.room(hero.world)
		var way := Vector3.ZERO
		# --- what he minds
		if good:
			var danger := false
			for k in s.marks:
				var id := str(k["x"]) + str(k["what"])
				seen[id] = float(seen.get(id, 0.0)) + dt
				if seen[id] < REACT:
					continue
				var d := Vector3(p.x - k["x"], 0, p.z - k["z"])
				var out: float = k["r"] + 0.5 - d.length()
				if out > 0.0:
					danger = true
					var best := Vector3.ZERO
					var least_ := 99.0
					for a in 16:
						var v := Vector3(cos(a * TAU / 16.0), 0, sin(a * TAU / 16.0))
						for far in [1.0, 2.0, 3.0, 4.0, 5.5, 7.0]:
							var q: Vector3 = p + v * far
							if far >= least_ or not _floor_ok(main, s, q) or Vector2(q.x - k["x"], q.z - k["z"]).length() < k["r"] + 0.4 or Vector2(q.x - s.base.x, q.z - s.base.z).length() < 3.6:
								continue
							least_ = far
							best = v
					way = best
					var left: float = k["of"] - k["t"]
					if least_ / 4.4 > left and left < 0.3 and hero._act != "lunge":
						hero.auto_lunge = s.world_of(p + (best if best != Vector3.ZERO else d.normalized()) * 4.0)
			if not danger and not s.series.is_empty():
				# (a stone's lee, the nearest that will hold)
				var best := Vector3.INF
				for i in s.stones.size():
					var q: Dictionary = s.stones[i]
					if not q["up"] or (i == 0 and int(s.series["i"]) == 0 and not s.series["stands"]):
						continue
					var at := Vector3(q["at"].x + 1.75, 0, q["at"].y)
					if at.distance_to(p) < best.distance_to(p) and _floor_ok(main, s, at):
						best = at
				if best != Vector3.INF and s.act != "spent":
					danger = true
					way = best - p
					if way.length() < 0.3:
						way = Vector3.ZERO
			if not danger:
				for e in s.eddies:
					var d := Vector3(p.x - e["x"], 0, p.z - e["z"])
					if d.length() < 3.1:
						way = d
						danger = true
			if danger:
				_go(way)
				continue
		# --- at it
		var at: Vector3 = s.room(boss.world)
		var d := Vector3(at.x - p.x, 0, at.z - p.z)
		var near: float = boss.r + (0.75 if not ranged else 3.6)
		if d.length() > near + 0.3:
			_go(_round_stones(s, p, d))
		elif d.length() < near - 0.35 and good:
			_go(-d)
		if d.length() < near + 0.6 and boss.h2.reachable(boss):
			hero.face = (boss.world - hero.world).normalized()
			hero.auto_attack = true
	_let()
	hero.auto_attack = false
	var hits := {}
	var moves := {}
	var shares := {}
	for k in boss.h2.told if is_instance_valid(boss) else []:
		if k.has("hit"):
			hits[k["hit"]] = int(hits.get(k["hit"], 0)) + 1
			if k.has("share"):
				shares[k["hit"]] = str(shares.get(k["hit"], "")) + " %d%%" % roundi(100.0 * k["share"])
		else:
			moves[k["move"]] = int(moves.get(k["move"], 0)) + 1
	print("FLOOD FIGHT %s %s: %s in %.1f s (frame %d); it %.0f%%; he %.0f%% (least %.0f%%), %d flasks; its moves %s; what struck him %s, of his life and barrier %s; life at its lowest %.0f%%, blows a minute %.1f" % [cls, "good" if good else "careless", "WON" if boss.dead else ("FELL" if not hero.alive else "NOT DONE"),
		t, Engine.get_process_frames(), 100.0 * maxf(0.0, boss.life) / boss.max_life, 100.0 * maxf(0.0, hero.life) / hero.max_life, 100.0 * least, flasks, moves, hits, shares, 100.0 * least, 60.0 * _big(hits) / t])
	if boss.dead:
		for i in 390:
			if _dir != "" and Engine.get_process_frames() % _every == 0:
				await RenderingServer.frame_post_draw
				main.get_viewport().get_texture().get_image().save_jpg("%s/%05d.jpg" % [_dir, Engine.get_process_frames()], 0.9)
			await main.get_tree().process_frame
	if _s != null and is_instance_valid(_s) and not _s.gave.is_empty():
		print("FLOOD LOOT the last thing fallen %.1f s into its death, what it leaves laid at %.1f s" % _s.gave)
	print("FLOOD DONE at %d" % Engine.get_process_frames())


func _go(w: Vector3) -> void:
	var d := Vector2(w.x * 2.0, w.z)
	if d.length() < 0.01:
		return
	d = d.normalized()
	Input.action_press("move_right" if d.x > 0 else "move_left", absf(d.x))
	Input.action_press("move_down" if d.y > 0 else "move_up", absf(d.y))


func _round_stones(s, p: Vector3, d: Vector3) -> Vector3:
	for q in s.stones:
		var o := Vector3(q["at"].x - p.x, 0, q["at"].y - p.z)
		if q["up"] and o.length() < 2.0 and o.dot(d) > 0.0 and o.length() < d.length():
			return Vector3(-o.z, 0, o.x) * signf(Vector3(-o.z, 0, o.x).dot(d) + 0.001) + d.normalized() * 0.3
	return d


func _floor_ok(main, s, q: Vector3) -> bool:
	var w: Vector2 = s.world_of(q)
	if not main.map.fits(w.x, w.y, 0.35):
		return false
	for k in s.stones:
		if k["up"] and Vector2(q.x - k["at"].x, q.z - k["at"].y).length() < k["r"] + 0.45:
			return false
	return true


static func _big(hits: Dictionary) -> int:
	var n := 0
	for k in hits:
		if not k in ["whirl", "eddy"]:
			n += int(hits[k])
	return n


## A picture's whole time in a fight, the game as it is: the spirit's (`--cost=fight`), and floor 10's boss's beside it (`--cost=eye`,
## with no `--desert`): ten seconds of each, from when it has stood a while.
func _cost_eye(main, hero) -> void:
	Save.restore_run(main, main.trial_run("warrior", 10))
	main.loot.derive()
	await main.go_to("floor10", "down")
	await main._wait(1.5)
	var B = preload("res://scripts/boss_fight.gd").new()
	B.main = main
	B.hero = hero
	B.kind = "eye"
	main.add_child(B)
	B.begin()
	hero.unhurt = true
	for b in B.targets:
		b.waits = false
		main._monsters.wake(b)
	# (onto his stone, by its own way across)
	if main.map.stone != null and B.targets.size() > 0:
		var S: Vector2 = B.targets[0].h2.stone_of(B.targets[0])
		hero.world = preload("res://scripts/act1/colossus_fight.gd").stone_to_world(S, 0.0, 0.0)
	await main._wait(9.0)
	print("FLOOD COST floor 10's boss fighting (%s): %.1f ms a picture, all of the game" % [str(B.targets[0].h2.a1["fight"].mode) if B.targets.size() > 0 and B.targets[0].h2.a1.has("fight") else "?", await _long(main)])


func _long(main) -> float:
	var t0 := Time.get_ticks_usec()
	for i in 200:
		await main.get_tree().process_frame
	return (Time.get_ticks_usec() - t0) / 200000.0
