## FLOOR 5 ANEW, LOOKED AT (`--only=lair --prisonanew=0|1 --shots=<dir> --phone=1266x585 --touch=1 [--laying=floor5v4_n1] [--view=first,fight,...]
## [--at=x,y;x,y] [--part=walk|things|moving|film] [--day=1]`): the same places with the switch off and on, the same figures in them; `walk`: every screen of the way
## from where he comes in to the Fleshmancer (doors and gates opened), told in numbers by tools/solid_numbers.py; `things`: what must be read on it.
extends "res://scripts/check_prison.gd"

const LAIR := {"first": Vector2(118.0, 172.6), "fight": Vector2(93.5, 173.5), "edge": Vector2(125.5, 183.5), "threshold": Vector2(92.4, 75.4), "hall": Vector2(114.0, 43.6)}
const THERE := {
	"fight": [["dagger", -2.4, -1.6], ["dagger", 0.6, 2.7], ["cultist", 5.2, -2.2], ["dagger", 2.9, 1.4], ["cultist", -5.6, 0.4], ["skeleton", 2.2, -3.0], ["dagger", -3.2, 2.6], ["skeleton", -0.8, -4.4]],
	"edge": [["dagger", -4.5, -2.5], ["cultist", -7.5, -3.5]],
	"threshold": [["dagger", 5.0, 0.4], ["cultist", 8.0, -2.0]],
	"hall": [["fleshmancer", -5.4, -1.2]],
}


func run(M, hero, dir: String) -> void:
	_m = M
	_h = hero
	_dir = dir
	hero.unhurt = true
	M.loot.taught = true
	hero.walked = 500.0
	M._touch.on = true
	NewFloor.on = true
	var lay: String = M._arg("laying") if M._arg("laying") != "" else "floor5v4"
	if M._arg("day") == "1":
		M.loot.morning = true
	M.visit_keep = {"place": "floor5", "seed": 4242, "layout": lay}
	await M.go_to("floor5", "down")
	await M._wait(1.0)
	if M.sight != null:
		M.sight.see_all()
	var tag := "new" if Anew.PRISON_ANEW else "today"
	if M._arg("part") == "walk":
		await _walk(lay, tag)
		if M.prison_anew != null:
			print("LAIR %s: %s" % [lay, M.prison_anew.held()])
		return
	if M._arg("part") == "things":
		await _read(tag)
		return
	if M._arg("part") == "moving":
		await _moving()
		return
	if M._arg("part") == "film":
		await _story()
		return
	if M._arg("part") == "through":
		await _through()
		return
	if M._arg("part") == "warnings":
		await _warnings()
		return
	var only: Array = Array(M._arg("view").split(",", false))
	var spots: Dictionary = LAIR.duplicate()
	if M._arg("at") != "":
		spots = {}
		only = []
		for q in M._arg("at").split(";"):
			spots["at_" + q.replace(",", "_")] = Vector2(float(q.get_slice(",", 0)), float(q.get_slice(",", 1)))
	var used: Array = []
	for v in spots:
		if not only.is_empty() and not only.has(v):
			continue
		hero.world = spots[v]
		hero.face = Vector2(-1, 0) if v == "hall" else Vector2(1, 0.0)
		hero._place()
		_away(24.0)
		await M._wait(1.4)
		if M._hud != null:
			M._hud.card = {}
			M._hud.floor_card = {}
		if M.guide != null:
			M.guide._speak = {}
		hero.world = spots[v]
		hero._place()
		_stand_there(spots[v], THERE.get(v, []), used)
		await M._wait(0.2)
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_png("%s/%s_%s.png" % [dir, v, tag])
		var hid := _glass(false)
		await RenderingServer.frame_post_draw
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_png("%s/%s_%s_bare.png" % [dir, v, tag])
		print("LAIR %s %s: draw calls %d; textures %.1f MB" % [v, tag, _calls(), RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TEXTURE_MEM_USED) / 1048576.0])
		# (without the game's own soft shadow under everybody on the floor, shadows.gd, which takes most of them on today's floor too)
		for c in M._place.get_children():
			if c.get_script() != null and c.get_script().resource_path.ends_with("/shadows.gd"):
				c.visible = false
				await RenderingServer.frame_post_draw
				await RenderingServer.frame_post_draw
				print("LAIR %s %s: draw calls %d without shadows.gd" % [v, tag, _calls()])
				c.visible = true
		for n in hid:
			n.visible = true
	if M.prison_anew != null:
		print("LAIR %s: %s" % [lay, M.prison_anew.held()])
	print("LAIR DONE (%s)" % tag)


## Every layer of the screen's own words and buttons put out of sight; those it hid.
func _glass(_on_it: bool) -> Array:
	var hid: Array = []
	for n in _m.get_tree().root.find_children("*", "CanvasLayer", true, false):
		if n.visible:
			n.visible = false
			hid.append(n)
	return hid


func _calls() -> int:
	var vp: Viewport = _m.get_viewport()
	return vp.get_render_info(Viewport.RENDER_INFO_TYPE_VISIBLE, Viewport.RENDER_INFO_DRAW_CALLS_IN_FRAME) + vp.get_render_info(Viewport.RENDER_INFO_TYPE_CANVAS, Viewport.RENDER_INFO_DRAW_CALLS_IN_FRAME)


## Whoever is within `far` of him put to sleep in a far corner of the floor.
func _away(far: float) -> void:
	var n := 0
	for m in _m._monsters.list:
		if is_instance_valid(m):
			m.state = "sleep"
			if m.world.distance_to(_h.world) < far:
				m.world = Vector2(10.5 + n % 6, 205.5 + n / 6 % 3)
				n += 1
				m._place()


func _stand_there(at: Vector2, who: Array, used: Array) -> void:
	for w in who:
		for m in _m._monsters.list:
			if is_instance_valid(m) and not m.dead and m.kind == w[0] and not used.has(m):
				used.append(m)
				m.world = at + Vector2(w[1], w[2])
				m.face = (_h.world - m.world).normalized()
				m.state = "chase"
				m._place()
				break


## A warning on the ground over the rift's cracks, on the polished stone and on the earth; gold; a pack at work round him.
func _read(tag: String) -> void:
	var used: Array = []
	for v in {"mine": Vector2(90.5, 178.0), "crack": Vector2(136.6, 75.6), "hall": Vector2(110.0, 45.0)}.keys():
		_h.world = {"mine": Vector2(90.5, 178.0), "crack": Vector2(136.6, 75.6), "hall": Vector2(110.0, 45.0)}[v]
		_h._place()
		_away(24.0)
		await _m._wait(1.0)
		_stand_there(_h.world, [["dagger", 1.4, -0.4], ["dagger", -1.3, 0.6], ["cultist", -4.6, -1.5]] if v != "hall" else [["fleshmancer", -4.2, -1.6]], used)
		if _m.loot.has_method("drop_gold"):
			_m.loot.drop_gold(_h.world + Vector2(-1.6, 1.4), 12)
		_m._monsters.perils.warn(_h.world.x + 1.6, _h.world.y - 1.0, 1.6, 2.2, 1.0, used[-1])
		for i in 6:
			await _m._wait(0.3)
			await RenderingServer.frame_post_draw
			_m.get_viewport().get_texture().get_image().save_png("%s/things_%s_%s_%d.png" % [_dir, v, tag, i])
	print("LAIR THINGS DONE (%s)" % tag)



## What moves of the place, each at a step of its own: the cage, the spikes, the lever, a chest, a door, a gate, the temple's door and its chains.
func _moving() -> void:
	var P = _m.prison_anew
	var shaft: Dictionary = _m.map.ways["shaft"]
	var L: Array = [["cage_half", Vector2(shaft["x"], shaft["y"]) + Vector2(3.5, 3.5), func(): P.show_variant("shaft", 0.35)], ["cage_down", Vector2(shaft["x"], shaft["y"]) + Vector2(3.5, 3.5), func(): P.show_variant("shaft", 1.0)]]
	for p in _m.map.props:
		if p["kind"] == "lever":
			L.append(["lever", Vector2(p["x"], p["y"]) + Vector2(1.5, 1.5), func(): P.prop_opened(int(p["i"]))])
	var chest: Dictionary = _m.map.props.filter(func(p): return p["kind"] == "chest")[0]
	L.append(["chest", Vector2(chest["x"], chest["y"]) + Vector2(1.5, 2.0), func(): P.prop_opened(int(chest["i"]))])
	for i in _m.map.doors.size():
		var d: Dictionary = _m.map.doors[i]
		if d["kind"] in ["gate", "templedoor"] or (d["kind"] == "door" and L.all(func(q): return q[0] != "door")):
			L.append([d["kind"], Vector2(d["middle"]["x"], d["middle"]["y"]) + Vector2(1.6, 1.6), (func(): P.show_variant("temple", 0.8)) if d["kind"] == "templedoor" else (func(): P.show_door(i, 0.5))])
	for i in _m.map.hazards.size():
		var z: Dictionary = _m.map.hazards[i]
		L.append(["trap_%s_%d" % [z["kind"], i], Vector2(z["x"], z["y"]) + Vector2(3.4, 1.0), func(): P.show_trap(i, "up" if z["kind"] == "spikes" else "", 1.0, true)])
	for q in L:
		_h.world = q[1]
		_h._place()
		_away(24.0)
		await _m._wait(0.9)
		_m.get_tree().paused = true
		q[2].call()
		await RenderingServer.frame_post_draw
		await RenderingServer.frame_post_draw
		_m.get_viewport().get_texture().get_image().save_png("%s/moving_%s.png" % [_dir, q[0]])
		_m.get_tree().paused = false
	print("LAIR MOVING DONE: %d" % L.size())


# --- his warnings beside the rift ---

func _his() -> Object:
	for m in _m._monsters.list:
		if is_instance_valid(m) and m.boss:
			return m
	return null


## He makes the act of this name now, whatever he was about to do.
func _act(boss, id: String) -> void:
	var B = boss.h2
	for i in B.ACTS.size():
		if B.ACTS[i]["id"] == id:
			B._start(boss, i, _h)
	for i in B.cds.size():
		B.cds[i] = 30.0
	B._blink_in = 60.0
	B._crowd = 0.0


## (`--part=warnings`: he and the hero in the corner the rift goes round, the worst place there is for it; each of his three warnings at its fullest)
func _warnings() -> void:
	var boss = _his()
	var r: Dictionary = {}
	for q in _m.map.rooms:
		if q["kind"] == "boss":
			r = q
	_h.unhurt = true
	_h.world = Vector2(r["x"] + 11.0, r["y"] + 11.0)
	_h._place()
	_clear(_h.world, 40.0)
	boss.waits = false
	var t := 0.0
	while t < 14.0 and (boss.waits or _m.get_viewport().get_camera_2d().zoom != Vector2.ONE or t < 3.0):
		t += await _frame()
	for q in [["fire", 1.9], ["rings", 1.05], ["shards", 0.62]]:
		boss.world = Vector2(r["x"] + 5.5, r["y"] + 5.5)
		_h.world = Vector2(r["x"] + 9.5, r["y"] + 8.5)
		_h.face = Vector2(-1, -1)
		_h._place()
		boss._place()
		_m._monsters.perils.list.clear()
		await _for(0.6)
		_act(boss, q[0])
		await _for(q[1])
		if _m._hud != null:
			_m._hud.card = {}
		await RenderingServer.frame_post_draw
		_m.get_viewport().get_texture().get_image().save_png("%s/warn_%s.png" % [_dir, q[0]])
		var P = _m.prison_anew
		print("LAIR WARNING %s: the rift at %.2f of itself" % [q[0], P._bright if P != null else 1.0])
		await _for(1.6)
	print("LAIR WARNINGS DONE")


## (`--part=through`: he walks from the mine through the threshold; three pictures of it)
func _through() -> void:
	_clear(_h.world, 40.0)
	_m.temple.keys = 2
	for p in [[Vector2(84.5, 75.5), Vector2(89.5, 75.5), 6.5, "at"], [Vector2.ZERO, Vector2(94.5, 75.5), 0.0, "in"]]:
		if p[0] != Vector2.ZERO:
			_h.world = p[0]
			_h._place()
			_clear(p[0], 40.0)
		await _walk_to(p[1], false, 4.0)
		await _for(p[2])
		await RenderingServer.frame_post_draw
		_m.get_viewport().get_texture().get_image().save_png("%s/through_%s.png" % [_dir, p[3]])
	print("LAIR THROUGH DONE")


# --- the film ---
## (`--part=film`, its frames saved to <shots>, its sound from --write-movie; tools/lair_film.sh cuts it: "FILM <name> <frame>" tells where to cut. He comes in, sees the pit, fights in the mine, unlocks the
## temple's door, goes through, fights in the temple, comes to the Fleshmancer's gate and into his hall.)

## (to a place that can be stood on, nearest to the one told)
func _walk_to(at: Vector2, fight := false, most := 9.0) -> void:
	if fight:
		await _to(_m._free_near(at), true, most)
		return
	var way := _way(_h.world, _m._free_near(at))
	var t := 0.0
	while not way.is_empty() and t < most:
		# (a corner cut leaves a step behind him: whichever of the next few he is at, he goes on from there)
		for k in range(mini(4, way.size()) - 1, -1, -1):
			if _h.world.distance_to(way[k]) < 1.1:
				way = way.slice(k + 1)
				break
		if not way.is_empty():
			_go(_screen(way[mini(2, way.size() - 1)] - _h.world))
		t += await _frame()
	_go(Vector2.ZERO)


func _clear(at: Vector2, far: float) -> void:
	var n := 0
	for m in _m._monsters.list:
		if is_instance_valid(m) and not m.boss and m.world.distance_to(at) < far:
			m.world = Vector2(24.5 + n % 14, 205.5 + (n / 14) % 4)
			m.state = "sleep"
			m._place()
			n += 1


func _jump(at: Vector2) -> void:
	_go(Vector2.ZERO)
	_h.auto_attack = false
	_h.world = at
	_h._place()
	_clear(at, 30.0)


func _story() -> void:
	_h.unhurt = false
	_h.max_life = 900.0
	_h.life = 900.0
	_clear(_h.world, 26.0)
	await _for(5.0)
	if _m.guide != null:
		_m.guide._speak = {}
	_mark("in")
	await _for(1.0)
	await _walk_to(Vector2(121.5, 178.5), false)
	await _walk_to(Vector2(126.5, 182.5), false)
	await _for(1.6)
	await _walk_to(Vector2(120.5, 188.5), false)
	await _walk_to(Vector2(108.5, 181.5), false)
	_mark("first")
	_jump(Vector2(99.5, 173.5))
	_pack(Vector2(92.5, 174.5), [["dagger", 0, 0], ["dagger", 1.0, 2.0], ["dagger", -1.6, -1.8], ["skeleton", -2.6, 1.2], ["cultist", -5.0, 0.4], ["cultist", -3.5, 4.2]])
	await _for(0.2)
	await _walk_to(Vector2(90.5, 175.5), true, 14.0)
	_mark("lock")
	_jump(Vector2(81.5, 75.5))
	_m.temple.keys = 2
	await _walk_to(Vector2(89.5, 75.5), false, 4.0)
	await _for(5.4)
	await _walk_to(Vector2(98.5, 76.5), false, 5.0)
	await _for(0.8)
	_mark("second")
	_jump(Vector2(122.5, 75.5))
	_pack(Vector2(134.5, 81.5), [["dagger", 0, 0], ["dagger", 1.4, 1.8], ["dagger", 1.0, -2.0], ["cultist", 5.0, 1.0], ["dagger", 3.0, 3.0], ["cultist", 4.0, -4.0], ["boneward", 6.0, 0.0]])
	await _for(0.2)
	await _walk_to(Vector2(134.5, 81.5), true, 13.0)
	_mark("gate")
	_jump(Vector2(131.5, 45.5))
	await _walk_to(Vector2(121.5, 42.5), false, 6.0)
	await _walk_to(Vector2(113.5, 43.5), false, 4.0)
	await _for(7.0)
	var boss = _his()
	var w := 0.0
	while boss.waits and w < 12.0:
		w += await _frame()
	_h.unhurt = true
	for q in [["fire", 4.2], ["rings", 3.6], ["shards", 3.0]]:
		_act(boss, q[0])
		await _for(0.8)
		await _to(_m._free_near(boss.world + (_h.world - boss.world).normalized().rotated(0.9) * 5.0), true, q[1] - 0.8)
		_go(Vector2.ZERO)
	await _to(_m._free_near(boss.world), true, 3.0)
	_mark("end")
	print("LAIR FILM DONE")
