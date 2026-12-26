## WHAT ORDINARY MONSTERS LAY ON THE GROUND, LOOKED AT AND COUNTED (--only=groundattacks --shots=<dir> --phone=1266x585 --touch=1):
##   --part=poison   the scorpion's pool at the foot of a back wall, of the two side walls, at the near edge, in the open: moments of each
##   --part=ground   where the cut says there is ground, laid over the place in green (to be held against what is painted)
##   --part=others   the other flat marks that go through the cut, at a back wall each on its own floor
##   --part=crowd    what twenty cultists take off a hero in a minute by their fire alone (--cls=warrior or ranger; --secs=60; --level=12; --pics=1)
##   --part=film     scorpions fought in the gorge (with --write-movie)
##   --part=rules    the pool's harm, tick by tick, and that nothing is left when its mark is gone
extends RefCounted

const OnGround := preload("res://scripts/on_ground.gd")
const SPOTS := {"back": Vector2(169.4, 149.4), "left": Vector2(139.4, 150.5), "right": Vector2(180.5, 160.4), "near": Vector2(200.5, 173.5), "open": Vector2(258.0, 239.5)}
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
			while float(p["t"]) < float(want[k]):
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


func _others() -> void:
	pass


func _rules() -> void:
	pass


func _film() -> void:
	pass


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
	for i in 400:
		var p: Vector2 = h.world + Vector2.from_angle(i * 2.39996) * (1.8 + 0.36 * sqrt(float(i)))
		if n < 20 and mgr.clear(p.x, p.y, 0.3):
			var m = C.one("cultist", p, (h.world - p).normalized())
			m.life = 1e7
			m.max_life = 1e7
			n += 1
	h.unhurt = false
	var full: float = h.max_life
	h.life = full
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
			if p["kind"] == "sigil":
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
	print("  CROWD %s: %d cultists, %.0f s: %.0f harm of %.0f life (%.1f lives), %d hurts, the worst %.1f of 100; under way at once: %d at most, %.1f as a rule" % [cls, n, t, lost, full, lost / full, hits, 100.0 * worst / full, most, busy / t])
