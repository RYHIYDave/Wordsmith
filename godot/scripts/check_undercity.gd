## FLOOR 12 ANEW, LOOKED AT (`--only=undercity --placesanew=0|12 --shots=<dir> --phone=1266x585 --touch=1 [--view=first,fight,river,hall] [--at=x,y;x,y]
## [--part=walk|things|moving|flood|film]`): the same places with the switch off and on, the same figures in them; `walk`: sixteen screens of the floor, told in
## numbers by tools/solid_numbers.py; `things`: warnings and gold on its floors; `moving`: each thing that moves, at a step of its own;
## `flood`: the sluices' water at nine moments of its clock.
extends "res://scripts/check_lair.gd"

const Places := preload("res://scripts/places_anew.gd")
const RK := preload("res://scripts/act2/ratking.gd")
const PLACES12 := {"first": Vector2(17.0, 59.5), "fight": Vector2(88.5, 40.5), "river": Vector2(141.0, 55.2), "hall": Vector2(116.0, 82.5), "pipes": Vector2(112.5, 76.5)}
const COMPANY := {
	"fight": [["dredger", -2.2, -0.6], ["rat", 1.4, 0.7], ["rat", 0.4, 1.5], ["scribe", 5.0, -1.0], ["dredger", 2.6, -0.4], ["rat", -1.0, 1.2], ["hushed", -3.0, 0.9], ["rat", 2.2, 1.4]],
	"river": [["dredger", 4.2, -1.2]],
	"hall": [["ratking", -4.6, 1.2]],
	"pipes": [],
}


func run(M, hero, dir: String) -> void:
	_m = M
	_h = hero
	_dir = dir
	hero.unhurt = true
	M.loot.taught = true
	hero.walked = 500.0
	M._touch.on = true
	M.visit_keep = {"place": "floor12", "seed": 4242, "layout": "floor12"}
	await M.go_to("floor12", "down")
	await M._wait(1.0)
	if M.sight != null:
		M.sight.see_all()
	var tag := "new" if Places.ON.has(12) else "today"
	match M._arg("part"):
		"walk":
			await _screens(tag)
		"things":
			await _read(tag)
		"moving":
			await _moving()
		"film":
			await _story()
		"cost":
			await _cost(tag)
		"rats":
			_m.prison_anew.bake_rats(_m.prison_anew.RATS)
		"flood":
			await _flooded()
		"voices":
			await _voices()
		"plates":
			await _plates()
		_:
			await _views(tag)
	if M.prison_anew != null:
		print("UNDERCITY: %s; sheet %s" % [M.prison_anew.held(), M.prison_anew._sheet.get_size()])
	print("UNDERCITY DONE (%s %s)" % [M._arg("part"), tag])


## His hall with nobody in it, screen beside screen (docs/audit/2026-12-24/ratking: what his drawn fight stands on).
func _plates() -> void:
	var boss = _his()
	# (`--view=today`: he as he is today, in the same hall, without his badges, his line and the errand's name; else the hall alone)
	if _m._arg("view") == "today":
		_h.world = Vector2(116.0, 82.5)
		_h._place()
		_away(24.0)
		await _m._wait(1.4)
		_h.face = Vector2(-1, 0)
		boss.carries = []
		_stand_there(_h.world, [["ratking", -4.6, 1.2]], [])
		await _m._wait(0.5)
		_quiet()
		_glass(false)
		boss.carries = []
		boss._said_t = 0.0
		for c in _m.find_children("*", "Node2D", true, false):
			if "text" in c and "VOICE" in str(c.get("text")).to_upper() and c.get_parent() is Node2D:
				c.get_parent().modulate.a = 0.0
		if boss.get("_over") is CanvasItem:
			boss._over.visible = false
		await _m.get_tree().process_frame
		await _shot("today_plain")
		return
	for dy in [-1, 0, 1]:
		for dx in [-1, 0, 1]:
			# (so many dots across and down: a tile is 64 by 32)
			var a: float = dx * 640.0 / 64.0
			var b: float = dy * 256.0 / 32.0
			_h.world = Vector2(116.0 + a + b, 82.5 - a + b)
			_h._place()
			_away(40.0)
			boss.visible = false
			_h.visible = false
			await _m._wait(1.6)
			_h.world = Vector2(116.0 + a + b, 82.5 - a + b)
			_h._place()
			_quiet()
			_glass(false)
			for c in _m._place.get_children():
				if c.get_script() != null and c.get_script().resource_path.ends_with("/shadows.gd"):
					c.visible = false
			# (and without the floor's errands: the two voices and their names)
			for c in _m.find_children("*", "Node2D", true, false):
				if "text" in c and "VOICE" in str(c.get("text")).to_upper() and c.get_parent() is Node2D:
					c.get_parent().modulate.a = 0.0
			await _m._wait(0.6)
			_h.visible = false
			boss.visible = false
			await _shot("plate_%d_%d" % [dx + 1, dy + 1])


func _quiet() -> void:
	if _m._hud != null:
		_m._hud.card = {}
		_m._hud.floor_card = {}
	if _m.guide != null:
		_m.guide._speak = {}


func _shot(name: String) -> void:
	await RenderingServer.frame_post_draw
	_m.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [_dir, name])


func _views(tag: String) -> void:
	var only: Array = Array(_m._arg("view").split(",", false))
	var spots: Dictionary = PLACES12.duplicate()
	if _m._arg("at") != "":
		spots = {}
		only = []
		for q in _m._arg("at").split(";"):
			spots["at_" + q.replace(",", "_")] = Vector2(float(q.get_slice(",", 0)), float(q.get_slice(",", 1)))
	var used: Array = []
	for v in spots:
		if not only.is_empty() and not only.has(v):
			continue
		_h.world = spots[v]
		_h.face = Vector2(-1, 0) if v == "hall" else Vector2(1, 0.0)
		_h._place()
		_away(24.0)
		await _m._wait(1.4)
		_quiet()
		if v == "pipes" and _m.prison_anew != null:
			_m.prison_anew._dry = 0.0
		_h.world = spots[v]
		_h._place()
		_stand_there(spots[v], COMPANY.get(v, []), used)
		await _m._wait(0.5 if v == "hall" else 0.2)
		_quiet()
		await _m.get_tree().process_frame
		await _shot("%s_%s" % [v, tag])
		print("UNDERCITY %s %s: draw calls %d; textures %.1f MB" % [v, tag, _calls(), RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TEXTURE_MEM_USED) / 1048576.0])
		var hid := _glass(false)
		await RenderingServer.frame_post_draw
		await _shot("%s_%s_bare" % [v, tag])
		for c in _m._place.get_children():
			if c.get_script() != null and c.get_script().resource_path.ends_with("/shadows.gd"):
				c.visible = false
				await RenderingServer.frame_post_draw
				await RenderingServer.frame_post_draw
				print("UNDERCITY %s %s: draw calls %d without shadows.gd" % [v, tag, _calls()])
				c.visible = true
		for n in hid:
			n.visible = true


## Whoever is near him put to sleep in a far room.
func _away(far: float) -> void:
	var n := 0
	for m in _m._monsters.list:
		if is_instance_valid(m):
			m.state = "sleep"
			if m.world.distance_to(_h.world) < far and not m.boss:
				var to := Vector2(37.5 + n % 9, 85.5 + n / 9 % 5) if _h.world.x > 60.0 or _h.world.y < 60.0 else Vector2(136.5 + n % 13, 78.5 + n / 13 % 3)
				m.world = to
				n += 1
				m._place()


## (off the floor for good: two hundred of them heaped on one spot, each with a name to find room for, stop the game: monster.gd _names_layout)
func _clear(at: Vector2, far: float) -> void:
	var L: Array = _m._monsters.list
	for i in range(L.size() - 1, -1, -1):
		var m = L[i]
		if is_instance_valid(m) and not m.boss and m.world.distance_to(at) < far:
			L.remove_at(i)
			m.queue_free()


## Sixteen screens: each room, and the tunnels between them.
func _screens(tag: String) -> void:
	var L: Array = [Vector2(27.5, 60.5), Vector2(56.5, 60.5), Vector2(71.5, 46.5), Vector2(80.5, 36.5), Vector2(115.5, 46.5), Vector2(128.5, 60.5), Vector2(144.5, 71.5), Vector2(133.5, 86.5), Vector2(41.5, 73.5), Vector2(92.5, 21.5)]
	for r in _m.map.rooms:
		L.append(_m._free_near(Vector2(r["x"] + r["w"] * 0.5, r["y"] + r["h"] * 0.72)))
	var n := 0
	var most := 0
	for p in L:
		_h.world = p
		_h._place()
		_away(24.0)
		await _m._wait(0.7)
		_h.world = p
		_h._place()
		await _m._wait(0.1)
		most = maxi(most, _calls())
		var hid := _glass(false)
		await RenderingServer.frame_post_draw
		await _shot("walk_%s_%02d" % [tag, n])
		for q in hid:
			q.visible = true
		n += 1
	print("UNDERCITY WALK: %d screens, most draw calls %d" % [n, most])


func _read(tag: String) -> void:
	var used: Array = []
	for q in [["dark", Vector2(56.5, 61.0)], ["lit", Vector2(75.0, 35.8)], ["hall", Vector2(112.0, 82.0)]]:
		_h.world = q[1]
		_h._place()
		_away(24.0)
		await _m._wait(1.0)
		_stand_there(_h.world, [["rat", 1.4, -0.2], ["dredger", -1.6, 0.6], ["scribe", 4.6, 0.5]], used)
		if _m.loot.has_method("drop_gold"):
			_m.loot.drop_gold(_h.world + Vector2(-1.6, 0.8), 12)
		_m._monsters.perils.warn(_h.world.x + 1.6, _h.world.y + 0.4, 1.6, 2.2, 1.0, used[-1])
		for i in 3:
			await _m._wait(0.4)
			await _shot("things_%s_%s_%d" % [q[0], tag, i])


func _moving() -> void:
	var P = _m.prison_anew
	var L: Array = []
	for b in [["bell0", Vector2(99.5, 60.5), 0.5], ["muffled", Vector2(87.5, 52.5), 0.5]]:
		L.append([b[0], b[1] + Vector2(1.6, 1.6), func(): P.show_variant(b[0], b[2])])
	for j in [_m.map.jar, _m.map.captain_jar]:
		L.append(["jar%d" % int(j["i"]), Vector2(j["x"], j["y"]) + Vector2(1.9, 1.9), func(): pass])
	for k in ["chest", "urn", "barrel"]:
		var p: Dictionary = _m.map.props.filter(func(q): return q["kind"] == k)[0]
		L.append([k, Vector2(p["x"], p["y"]) + Vector2(1.5, 1.8), (func(): P.prop_opened(int(p["i"]))) if k == "chest" else (func(): P.prop_broken(int(p["i"])))])
	L.append(["trap", Vector2(142.5, 74.5), func(): P.show_trap(0, "up", 1.0, false)])
	L.append(["onward", Vector2(92.5, 86.5), func(): P.show_variant("onward", 1.0)])
	L.append(["sluice", Vector2(108.5, 91.5), func(): for i in 4: P._show("sluice%d" % i, 3)])
	for q in L:
		_h.world = _m._free_near(q[1])
		_h._place()
		_away(24.0)
		await _m._wait(0.8)
		_quiet()
		await _shot("moving_%s_a" % q[0])
		_m.get_tree().paused = true
		P.set_process(false)
		q[2].call()
		await RenderingServer.frame_post_draw
		await _shot("moving_%s_b" % q[0])
		P.set_process(true)
		_m.get_tree().paused = false


## His sluices' water, stopped at nine moments of its clock (`--part=flood`): it breaks out, runs, breaks on the wall, stands, drains, dries.
func _flooded() -> void:
	var P = _m.prison_anew
	_h.world = Vector2(118.0, 84.5)
	_h._place()
	_away(24.0)
	await _m._wait(1.4)
	_quiet()
	var boss = _his()
	boss.world = Vector2(112.5, 86.0)
	boss._place()
	var C: Dictionary = RK.cistern_of(boss)
	_glass(false)
	await _m._wait(0.3)
	_m.get_tree().paused = true
	P.set_process(false)
	for t in [2.12, 2.24, 2.42, 2.8, 3.6, 4.6, 5.4, 6.0, 7.0]:
		var dried: bool = t > 6.0
		P._sluice = null if dried else {"t": t, "x": C["x"], "y": C["y"], "wx": C["x"], "wy": C["y"], "w": Vector2(C["x"], C["y"]), "a": C["half"], "b": C["across"], "c": 1 if C["alongY"] else 0}
		P._ft = t
		P._flood_goes(0.0)
		P._air.queue_redraw()
		await RenderingServer.frame_post_draw
		await _shot("flood_%03d" % roundi(t * 100.0))
	P.set_process(true)
	_m.get_tree().paused = false


# --- the rats that stop and fall, the jars that turn, the voices that go home ---

func _voices() -> void:
	_clear(_h.world, 40.0)
	var P = _m.prison_anew
	_h.world = Vector2(142.0, 53.6)
	_h._place()
	_clear(_h.world, 40.0)
	await _m._wait(1.0)
	P._fall_in = 0.0
	for i in 12:
		await _m._wait(0.25)
		_quiet()
		await _shot("voices_fall_%02d" % i)
	print("UNDERCITY FALL: one fell %s" % str(P._fall_in > 2.0))
	_h.world = Vector2(115.0, 82.0)
	_h._place()
	var boss = _his()
	boss.waits = false
	await _m._wait(1.5)
	var n: int = P._homing.size()
	boss._die() if boss.has_method("_die") else boss.set("dead", true)
	for i in 8:
		await _m._wait(1.2)
		_quiet()
		await _shot("voices_home_%02d" % i)
	print("UNDERCITY HOME: %d before he died, %d jars go home after, %.1f s" % [n, P._homing.size(), P._home])


# --- what it costs ---

## (`--part=cost`: a quiet hall and a cistern, nobody else on the floor: the whole frame of script here, the middle one of ninety, and of it this place's own)
func _cost(tag: String) -> void:
	_clear(_h.world, 999.0)
	for v in ["hall", "river"]:
		_h.world = PLACES12[v]
		_h._place()
		await _m._wait(1.0)
		var ms: Array = []
		for i in 90:
			await _m.get_tree().process_frame
			ms.append(Performance.get_monitor(Performance.TIME_PROCESS) * 1000.0)
		ms.sort()
		var own := ""
		if _m.prison_anew != null:
			var t := Time.get_ticks_usec()
			for i in 50:
				_m.prison_anew._process(0.0)
			own = "; its _process %.2f ms, what stirs %.2f ms" % [(Time.get_ticks_usec() - t) / 50000.0, _m.prison_anew.drew / 1000.0]
		print("UNDERCITY COST %s %s: %.1f ms a frame%s" % [v, tag, ms[45], own])


# --- the film ---
## (`--part=film --bossintros=1 --ratkingintro=1`: tools/undercity_film.sh cuts it: he comes in, goes by the first jars and is met at the first cistern; past
## the wall that whispers; fights under the river of rats; goes into the King's hall; his entrance and his first blows.)

func _story() -> void:
	_h.unhurt = false
	_h.max_life = 1400.0
	_h.life = 1400.0
	if _m._arg("from") == "hall":
		await _his_hall()
		return
	_clear(_h.world, 40.0)
	await _for(6.0)
	_quiet()
	_mark("in")
	await _for(0.8)
	await _walk_to(Vector2(17.5, 60.5), false, 3.0)
	_pack(Vector2(34.5, 59.5), [["rat", 0, 0], ["rat", 0.6, 1.4], ["rat", -0.6, -1.4], ["rat", 1.4, 0.4], ["dredger", 1.2, -2.6], ["rat", 0.2, 2.4], ["hushed", 2.0, 2.6], ["dredger", 1.8, 3.4]])
	await _to(_m._free_near(Vector2(34.5, 60.5)), true, 14.0)
	_mark("whisper")
	_jump(Vector2(49.0, 60.5))
	await _walk_to(Vector2(56.5, 60.5), false, 3.4)
	await _for(1.8)
	await _walk_to(Vector2(66.5, 62.5), false, 3.0)
	await _for(1.6)
	_mark("river")
	_jump(Vector2(131.0, 55.6))
	if _m.prison_anew != null:
		_m.prison_anew._fall_in = 99.0
	_pack(Vector2(140.5, 53.6), [["rat", 0, 0], ["rat", 1.2, 1.0], ["rat", 1.0, -1.0], ["dredger", 2.6, 0.2], ["scribe", 5.5, 0.6], ["rat", 2.0, 1.2], ["rat", 3.0, -1.4], ["dredger", 4.0, 1.0]])
	await _to(_m._free_near(Vector2(141.5, 54.0)), true, 13.0)
	await _his_hall()


func _his_hall() -> void:
	_mark("hall")
	_jump(Vector2(133.5, 86.5))
	var boss = _his()
	_h.unhurt = true
	await _walk_to(Vector2(121.5, 86.5), false, 5.0)
	var w := 0.0
	while (boss.waits or _m.get_viewport().get_camera_2d().zoom != Vector2.ONE) and w < 16.0:
		if boss.cine == null and w < 4.0:
			_go(_screen(boss.world - _h.world))
		else:
			_go(Vector2.ZERO)
		w += await _frame()
	_go(Vector2.ZERO)
	# (nothing fells him here: a film of the hall, not of how the fight goes)
	_h.unhurt = true
	await _to(_m._free_near(boss.world), true, 12.0)
	# (he is felled here by the check, so that the voices are seen to go home)
	_go(Vector2.ZERO)
	if is_instance_valid(boss) and not boss.dead:
		boss._die()
	await _for(8.5)
	_mark("end")
