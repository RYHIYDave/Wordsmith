## WHAT ORDINARY MONSTERS LAY ON THE GROUND, LOOKED AT AND COUNTED (--only=groundattacks --shots=<dir> --phone=1266x585 --touch=1):
##   --part=poison   the scorpion's pool at the foot of a back wall, of the two side walls, at the near edge, in the open: moments of each
##   --part=ground   where the cut says there is ground, laid over the place in green (to be held against what is painted)
##   --part=others   the other flat marks that go through the cut, at a back wall each on its own floor
##   --part=crowd    what twenty cultists take off a hero in a minute by their fire alone (--cls=warrior or ranger; --secs=60; --level=12; --pics=1)
##   --part=film     scorpions fought in the gorge (with --write-movie)
##   --part=rules    the pool's harm, tick by tick, and that nothing is left when its mark is gone
extends RefCounted

const OnGround := preload("res://scripts/on_ground.gd")
const SPOTS := {"back": Vector2(169.4, 149.4), "left": Vector2(139.4, 150.5), "right": Vector2(180.5, 160.4), "near": Vector2(200.5, 173.5), "open": Vector2(172.5, 153.0)}
var M
var h
var C
var _dir := ""


func _shot(name: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [_dir, name])


func _floor(fl: String, lay := "") -> void:
	load("res://scripts/new_floor.gd").on = true
	if lay != "":
		M.visit_keep = {"place": fl, "seed": 4242, "layout": lay}
	await M.go_to(fl, "down")
	await M._wait(1.0)
	if M.sight != null:
		M.sight.see_all()
	if M._monsters.get("horde") != null:
		for q in M._monsters.horde.crowds:
			q["state"] = "done"
	C.clear()


func _stand(at: Vector2) -> void:
	h.world = at
	h.face = Vector2(-1, 0)
	h._place()
	await M._wait(1.4)
	if M._hud != null:
		M._hud.card = {}
		M._hud.floor_card = {}


func glob(at: Vector2, from: Vector2, src = null) -> Dictionary:
	var S = load("res://scripts/act1/scorpion.gd")
	var d := at.distance_to(from)
	var fly := 0.45 + 0.07 * d
	var p := {"kind": "a1", "a1": "scorpion:glob", "x": at.x, "y": at.y, "fx": 1.0, "fy": 0.0, "t": 0.0, "hit": fly, "dur": fly + float(S.SPIT["stays"]) + float(S.SPIT.get("stain", 0.0)), "dmg": 20.0, "done": 0,
		"a": from.x, "b": from.y, "c": 11.75, "d": 40.0 + 6.0 * d, "hand": 1, "src": src, "by": {}, "fig": null}
	M._monsters.perils.list.append(p)
	return p


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	_dir = dir
	h.unhurt = true
	M.loot.taught = true
	h.walked = 999.0
	C = load("res://scripts/check_small_room.gd").new()
	C.M = M
	C.h = h
	match M._arg("part"):
		"ground":
			await _ground()
		"others":
			await _others()
		"rules":
			await _rules()
		"film":
			await _film()
		"crowd":
			await _crowd()
		_:
			await _poison()
	print("GROUNDATTACKS DONE")


func _poison() -> void:
	await _floor("floor8", "floor8v3")
	var D: Dictionary = JSON.parse_string(preload("res://scripts/packed.gd").text("res://assets/floor8v3/monsters.json"))["defs"]
	C._d1.merge(D)
	for v in SPOTS:
		var at: Vector2 = SPOTS[v]
		C.clear()
		await _stand(at + (Vector2(1.6, 1.6) if v != "near" else Vector2(-1.7, -1.7)))
		var m = C.one("scorpion", h.world + (Vector2(2.4, -1.0) if v != "near" else Vector2(-2.0, 0.6)), Vector2(-1, 0), "sleep")
		m.held_in = true
		var p := glob(at, m.world, m)
		var a := glob(at + Vector2(2.2, -2.0) if v == "open" else at, m.world, m) if v == "open" else p
		var want := [0.3, float(p["hit"]) + 0.09, float(p["hit"]) + 0.24, float(p["hit"]) + 1.6, float(p["hit"]) + 4.2, float(p["hit"]) + 4.9] if v in ["open", "back"] else [float(p["hit"]) + 1.6]
		for k in want.size():
			while float(p["t"]) < float(want[k]) and M._monsters.perils.list.has(p):
				await M.get_tree().process_frame
			await _shot("poison_%s_%d" % [v, k])
		print("  poison, %s: ground at its middle %s" % [v, OnGround.ground_at(M.map, at.x, at.y)])
		M._monsters.perils.clear()


## (green where there is ground, by the same cut every mark goes through)
class Over extends Node2D:
	var mid := Vector2.ZERO

	func _draw() -> void:
		draw_rect(Rect2(mid - Vector2(700, 400), Vector2(1400, 800)), Color(0.1, 1.0, 0.3, 0.35))


func _ground() -> void:
	var where: Array = Array(str(M._arg("at")).split(";", false)).map(func(q): return Vector2(float(q.get_slice(",", 0)), float(q.get_slice(",", 1))))
	var fl: String = M._arg("where") if M._arg("where") != "" else "floor8"
	await _floor(fl, M._arg("laying") if M._arg("laying") != "" else ("floor8v3" if fl == "floor8" else ""))
	if where.is_empty():
		where = SPOTS.values() if fl == "floor8" else [h.world]
	var o := Over.new()
	var P = M._monsters.perils
	P.get_parent().add_child(o)
	P.get_parent().move_child(o, P.get_index() + 1)
	OnGround.lay(o, M.map)
	for i in where.size():
		await _stand(where[i])
		o.mid = M.Iso.to_screen(where[i].x, where[i].y)
		o.queue_redraw()
		await M.get_tree().process_frame
		await _shot("ground_%s_%d" % [fl, i])


## Every other flat mark that goes through the cut, laid at the foot of a back wall, each on its own floor: [name, floor, how it is laid, when to look].
func _others() -> void:
	var list := [
		["red_field", "floor8", func(P, a): P.warn(a.x, a.y, 1.75, 1.0, 0.0, null), 0.7],
		["quake", "floor8", func(P, a): P.list.append(_a1("qgolem:quake", a, 1.6, 0.0)), 0.5],
		["burning_floor", "floor7", func(P, a): P.list.append(_a1("firepot:pot", a, 4.0, 0.4)), 1.8],
		["troll_slam", "floor8", func(P, a): load("res://scripts/small_trolls.gd").slam(P, a), 0.35],
		["cult_fire", "floor3", func(P, a): P.list.append({"kind": "sigil", "x": a.x, "y": a.y, "t": -0.2, "cast": 1.2, "dmg": 0.0, "src": _stood(a), "done": 0, "by": {}}), 0.12],
		["great_lifts", "floor5", func(P, a): P.list.append(_great(a, -0.25)), 0.12],
		["great_bursts", "floor5", func(P, a): P.list.append(_great(a, -0.02)), 0.17],
		["cult_broken_off", "floor8", func(P, a): P.list.append({"kind": "sigil", "x": a.x, "y": a.y, "t": -0.5, "cast": 1.2, "dmg": 0.0, "src": null, "done": 0, "by": {}}), 0.12],
		["cult_dent", "floor3", func(P, a): P.list.append({"kind": "sigil", "x": a.x, "y": a.y, "t": -0.01, "cast": 1.2, "dmg": 0.0, "src": null, "done": 0, "by": {}}), 1.2],
	]
	for q in list:
		if M._arg("lay") != "" and not q[0] in M._arg("lay").split(","):
			continue
		await _floor(q[1])
		var a := _foot()
		await _stand(a + Vector2(1.5, 1.5))
		M._monsters.perils.clear()
		q[2].call(M._monsters.perils, a)
		await M._wait(q[3])
		await _shot("others_%s" % q[0])
		print("  %s on %s at %s" % [q[0], q[1], a])


func _great(a: Vector2, t: float) -> Dictionary:
	var m = _stood(a)
	m.state = "act"
	return {"kind": "kb_sigil", "x": a.x + 1.0, "y": a.y + 1.0, "t": t, "dmg": 0.0, "src": m, "done": 0, "by": {}}


func _stood(_a: Vector2):
	var m = Node2D.new()
	m.set_script(load("res://scripts/check_ground_stub.gd"))
	M.add_child(m)
	return m


func _a1(name: String, a: Vector2, dur: float, hit: float) -> Dictionary:
	return {"kind": "a1", "a1": name, "x": a.x, "y": a.y, "fx": 1.0, "fy": 0.0, "t": 0.0, "hit": hit, "dur": dur, "dmg": 0.0, "done": 0, "a": a.x + 3.0, "b": a.y, "c": 12.0, "d": 40.0, "hand": 1, "src": null, "by": {}, "fig": null}


## The foot of a back wall near where he comes in: ground, and all of three tiles behind it none.
func _foot() -> Vector2:
	var best := Vector2(h.world)
	var bd := 1e9
	for y in range(5, M.map.h - 5):
		for x in range(5, M.map.w - 5):
			var p := Vector2(x + 0.5, y + 0.5)
			var d: float = p.distance_to(h.world)
			if d >= bd or not range(3).all(func(i): return range(3).all(func(j): return M.map.walkable(x + i, y + j))):
				continue
			if range(1, 4).all(func(i): return M.map.tile(x - i, y - i) == 2 and M.map.tile(x - i, y) == 2 and M.map.tile(x, y - i) == 2):
				bd = d
				best = p
	return best


## THE POOL'S HARM IS AS IT WAS: one who stands in it, hurt by hurt, and when; and nothing left of a mark that is gone.
func _rules() -> void:
	await _floor("floor8", "floor8v3")
	await _stand(SPOTS["open"])
	h.unhurt = false
	h.max_life = 1e6
	h.life = 1e6
	var p := glob(h.world, h.world + Vector2(4, 0))
	var had: Array = []
	var last: float = h.life
	var before: int = M._monsters.perils.stands.get_child_count()
	var most := 0
	while M._monsters.perils.list.has(p):
		h.life = 1e6
		last = h.life
		await M.get_tree().process_frame
		most = maxi(most, M._monsters.perils.stands.get_child_count())
		if h.life < last - 0.01:
			had.append("%.2f: %.1f" % [float(p["t"]) - float(p["hit"]), last - h.life])
	for i in 4:
		await M.get_tree().process_frame
	print("  the pool's hurts (seconds since it landed: how much): %s" % ", ".join(had))
	print("  pictures of its own while it lay: %d; left of them: %d" % [most - before, p.keys().filter(func(k): return str(k).begins_with("fx_") and is_instance_valid(p[k])).size()])


## (as the phone's stick pushes him)
func _go(d: Vector2) -> void:
	var t = M._touch
	if t != null and t.on:
		t.stick["active"] = d != Vector2.ZERO
		t.stick["ox"] = 88.0
		t.stick["oy"] = 226.0
		t.stick["dx"] = d.normalized().x * 40.0
		t.stick["dy"] = d.normalized().y * 40.0
	h.auto_dir = d


func _nearest():
	var best = null
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and m.visible and (best == null or m.world.distance_to(h.world) < best.world.distance_to(h.world)):
			best = m
	return best


## THE FILMS, true fights: --film=poison (scorpions in the gorge, 10 s and a little), --film=fire (cultists behind a crowd of skeletons). He fights the nearest, and runs from the
## ground that grows hot or is wet when he looks (`looks`: not always).
func _film() -> void:
	var fire: bool = M._arg("film") == "fire"
	var secs := float(M._arg("secs")) if M._arg("secs") != "" else (16.0 if fire else 11.0)
	seed(int(M._arg("dice")) if M._arg("dice") != "" else 11)
	if fire:
		await _floor(M._arg("where") if M._arg("where") != "" else "floor3")
	else:
		await _floor("floor8", "floor8v3")
	var defs := "res://assets/%s/monsters.json" % (M._arg("defs") if M._arg("defs") != "" else ("floor3v4" if fire else "floor8v3"))
	C._d1.merge(JSON.parse_string(preload("res://scripts/packed.gd").text(defs))["defs"])
	var at: Vector2 = C._wide() if fire else SPOTS["back"] + Vector2(0.9, 0.9)
	if M._arg("at") != "":
		at = Vector2(float(M._arg("at").get_slice(",", 0)), float(M._arg("at").get_slice(",", 1)))
	h.world = at
	h._place()
	await M._wait(3.5)
	C.clear()
	var folk: Array = []
	if fire:
		for i in 9:
			folk.append(["cultist", 4.2 + 0.35 * (i % 4), i * 0.7 + 0.2])
		for i in 7:
			folk.append(["skeleton", 5.4 + 0.5 * (i % 3), i * 0.9])
	else:
		for i in 5:
			folk.append(["scorpion", 4.6 + 0.4 * i, -0.4 + i * 0.6])
	for q in folk:
		for k in 24:
			var p: Vector2 = at + Vector2.from_angle(float(q[2]) + k * 0.26) * float(q[1])
			if M._monsters.clear(p.x, p.y, 0.35) and M._monsters.list.all(func(o): return o.world.distance_to(p) > 0.7):
				var m = C.one(q[0], p, (at - p).normalized())
				m.max_life *= 2.5 if q[0] == "scorpion" else (2.0 if fire else 1.0)
				m.life = m.max_life
				if m.h2 != null and m.h2.cds.size() > 1:
					m.h2.cds[1] = 0.1 + 0.8 * M._monsters.list.size()
				break
	print("FILM FROM %d: %d of them at %s" % [Engine.get_frames_drawn(), M._monsters.list.size(), at])
	var t := 0.0
	var flee := 0.0
	var way := Vector2.ZERO
	while t < secs:
		await M.get_tree().process_frame
		var dt: float = h.get_process_delta_time()
		t += dt
		flee -= dt
		var near = null
		for p in M._monsters.perils.list:
			var r := 0.0
			if p["kind"] == "sigil" and float(p["t"]) > -0.62 and float(p["t"]) < 0.05 and not p.has("cold"):
				r = 1.4
			elif str(p.get("a1", "")) == "scorpion:glob" and float(p["t"]) > 0.25 and float(p["t"]) < float(p["hit"]) + 4.0:
				r = 1.4
			if r > 0.0 and h.world.distance_to(Vector2(p["x"], p["y"])) < r + 0.25:
				near = Vector2(p["x"], p["y"])
		if near != null and flee <= -0.2:
			flee = 0.5
			var best := -1e9
			for k in 16:
				var d := Vector2.from_angle(k * TAU / 16.0)
				var q: Vector2 = h.world + d * 1.9
				if not M.map.fits(q.x, q.y, 0.3) or not M.map.fits(h.world.x + d.x, h.world.y + d.y, 0.3):
					continue
				var good: float = q.distance_to(near) - 0.25 * q.distance_to(at)
				if good > best:
					best = good
					way = d
		h.auto_attack = false
		if flee > 0.0:
			_go(M.Iso.to_screen(way.x, way.y).normalized())
			continue
		_go(Vector2.ZERO)
		var foe = _nearest()
		if foe != null:
			var to: Vector2 = foe.world - h.world
			if to.length() > 1.5:
				_go(M.Iso.to_screen(to.x, to.y).normalized())
			else:
				h._turn(to.normalized())
				h.auto_attack = true
	print("FILM TILL %d" % Engine.get_frames_drawn())


# --- the crowd's sum ---

func _hero(cls: String, level: int) -> void:
	M._build("floor5", "start")
	M._arrived()
	await M._wait(0.8)
	M.set_class(cls, true)
	M._kit_look()
	M.loot.level = level
	M.loot.derive()
	h.loadout.set_level(level, false)
	M.trial = 1
	if M._hud != null:
		M._hud.lesson_t = -1.0
		M._hud._lesson_told = true
	if M.sight != null:
		M.sight.see_all()


func _crowd() -> void:
	seed(4242)
	var cls: String = M._arg("cls") if M._arg("cls") != "" else "warrior"
	var secs := float(M._arg("secs")) if M._arg("secs") != "" else 60.0
	await _hero(cls, int(M._arg("level")) if M._arg("level") != "" else 12)
	var mgr = M._monsters
	if mgr.horde != null:
		for q in mgr.horde.crowds:
			q["state"] = "done"
	for m in mgr.list.duplicate():
		mgr.take_off(m)
	C._d1.merge(JSON.parse_string(preload("res://scripts/packed.gd").text("res://assets/floor5v4/monsters.json"))["defs"])
	h.world = C._wide()
	h._place()
	var n := 0
	var many := int(M._arg("many")) if M._arg("many") != "" else 20
	for i in 400:
		var p: Vector2 = h.world + Vector2.from_angle(i * 2.39996) * (1.8 + 0.36 * sqrt(float(i)))
		if n < many and mgr.clear(p.x, p.y, 0.3):
			var m = C.one("cultist", p, (h.world - p).normalized())
			m.life = 1e7
			m.max_life = 1e7
			n += 1
	h.unhurt = false
	var full: float = h.max_life
	h.life = full
	# (nothing is looked at: the pictures are not drawn; it needs --fixed-fps)
	RenderingServer.render_loop_enabled = M._arg("pics") != ""
	var t := 0.0
	var lost := 0.0
	var hits := 0
	var worst := 0.0
	var most := 0
	var busy := 0.0
	var home: Vector2 = h.world
	while t < secs:
		await M.get_tree().process_frame
		var dt: float = h.get_process_delta_time()
		t += dt
		if h.life < full - 0.01:
			lost += full - h.life
			worst = maxf(worst, full - h.life)
			hits += 1
		h.life = full
		var now := 0
		for p in mgr.perils.list:
			if p["kind"] == "sigil" and float(p["t"]) < 0.0:
				now += 1
		most = maxi(most, now)
		busy += now * dt
		# (HIS HAND: at the nearest, a blow when he is there; the ranger keeps off three tiles; every four seconds he goes to the other side of them)
		var best = null
		var bd := 1e9
		for m in mgr.list:
			if is_instance_valid(m) and not m.dead and m.world.distance_to(h.world) < bd:
				bd = m.world.distance_to(h.world)
				best = m
		h.auto_attack = false
		var d := Vector2.ZERO
		if best != null:
			var to: Vector2 = best.world - h.world
			if fmod(t, 4.0) > 3.0:
				d = (home - h.world + Vector2.from_angle(floorf(t / 4.0) * 2.4) * 3.0)
			elif cls == "ranger" and bd < 2.6:
				d = -to
			elif cls != "ranger" and bd > 1.5:
				d = to
			else:
				h._turn(to.normalized())
				h.auto_attack = true
		h.auto_dir = M.Iso.to_screen(d.x, d.y).normalized() if d.length() > 0.2 else Vector2.ZERO
		if M._arg("pics") != "" and int(t * 2.0) != int((t - dt) * 2.0) and t < 12.0:
			await _shot("crowd_%s_%04.1f" % [cls, t])
	RenderingServer.render_loop_enabled = true
	print("  CROWD %s: %d cultists, %.0f s: %.0f harm of %.0f life (%.1f lives), %d hurts, the worst %.1f of 100; under way at once: %d at most, %.1f as a rule" % [cls, n, t, lost, full, lost / full, hits, 100.0 * worst / full, most, busy / t])
