## THE PRINCESS PAINTED ANEW, IN THE RUNNING GAME (`--only=princessanew --princessanew=1 --shots=<dir> --phone=1266x585 --touch=1`): floor 16, the Swan Pavilion.
##   `--what=poses`  each of her moves begun and pictured at the seconds POSES says, the hero before him; then her death (`--pose=<name>`: only it)
##   `--what=look`   her and the hero side by side, standing (with `--princessanew=0` for today's)
##   `--what=ailing` her burning, poisoned and chilled, each once, and the box round her measured: PRINCESSAILS lines
##   `--what=fight`  a real fight, both their lives real, the hero played by `_play`: `--secs=70`. Prints PRINCESSFIGHT lines. With `--princessintro=1`
##     his entrance first. For a film `--frames=<dir>` keeps every picture as the phone shows it, the sound from --write-movie
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Save := preload("res://scripts/save.gd")
const Talents := preload("res://scripts/talents.gd")
const PR := preload("res://scripts/act3/princess.gd")

## [name, act, seconds into it (over 10: into what it has laid), where the hero stands from her (tiles)]
const POSES := [
	["lash", 0, [0.4, 0.69, 0.767, 0.8, 0.9], Vector2(4.2, 1.6)], ["snare", 1, [0.7, 0.834, 10.02, 10.2, 11.5], Vector2(4.0, 1.0)], ["eleven", 2, [0.85, 0.967, 10.12, 10.3], Vector2(4.4, 0.8)],
	["vow", 3, [0.9, 1.0, 1.2, 11.6], Vector2(3.0, 1.6)], ["ride", 4, [0.4, 0.8, 1.35], Vector2(3.0, 1.0)], ["leap", 5, [0.25, 0.5, 0.67, 0.867, 0.95], Vector2(3.7, -3.3)],
]

var M
var h
var boss
var dir := ""


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	seed(int(M._arg("seed")) if M._arg("seed") != "" else 7)
	var what: String = M._arg("what") if M._arg("what") != "" else "poses"
	_season()
	M.go_to("floor16", "down")
	await M._wait(1.5)
	h = M.hero
	for m in M._monsters.list:
		if is_instance_valid(m) and m.boss:
			boss = m
	if boss == null:
		print("PRINCESSANEW WRONG: no boss")
		return
	if M._touch != null:
		M._touch.set_process(false)
	match what:
		"look":
			await _look()
		"hall":
			await _hall()
		"ailing":
			await _ailing()
		"fight":
			await _fight()
		_:
			await _poses()


func _snap(name: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, name])


## He awake, and holding still: none of his moves ready.
func _still() -> void:
	h.unhurt = true
	h.world = M._spot_near(boss.world, 3.4, boss.world)
	var t := 0.0
	while boss.waits and t < 14.0:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	boss.waits = false
	_taught()
	# (in the middle of his hall)
	for r in M.map.rooms:
		if r["kind"] == "boss":
			boss.world = M._free_near(Vector2(float(r["x"]) + float(r["w"]) / 2.0, float(r["y"]) + float(r["h"]) / 2.0))
	h.world = boss.world + Vector2(3, 0.5)
	h._place()
	await _wait_calm(0.6)
	while boss.h2.act != null:
		await _wait_calm(0.1)
	await _wait_calm(4.5)


func _taught() -> void:
	M.loot.taught = true
	M.loot.meld_taught = true
	M.loot.points = 0
	M.loot.words = {}
	# (he has walked before: no first lesson over the picture)
	h.walked = 9999.0


func _wait_calm(secs: float) -> void:
	var t := 0.0
	while t < secs:
		_calm()
		await M.get_tree().process_frame
		t += M.get_process_delta_time()


func _calm() -> void:
	boss._cd = 99.0
	boss.h2.a1["hv"] = 9.0
	boss.h2.a1["gk"] = 0
	for k in boss.h2.cds.size():
		boss.h2.cds[k] = 99.0


func _look() -> void:
	await _still()
	for k in 3:
		h.world = boss.world + [Vector2(2.0, 0.4), Vector2(1.5, 1.5), Vector2(0.3, 2.1)][k]
		h._place()
		await _wait_calm(0.7)
		await _snap("look%d" % k)
	print("PRINCESSANEW LOOK done")


## The empty hall, for her drawn fight (tools/princess_fight_drawn.py): nobody in it, no buttons (`--zoom=0.6`: from further off). Prints where a tile lies in the picture.
func _hall() -> void:
	await _still()
	# (she and what goes round her far off, and a moment for it to follow her; then all stands still)
	boss.world = Vector2(-90, -90)
	boss.position = Vector2(-9000, -9000)
	for i in 12:
		_calm()
		await M.get_tree().process_frame
	boss.set_process(false)
	M._monsters.set_process(false)
	for m in M._monsters.list:
		if is_instance_valid(m):
			m.set_process(false)
			m.visible = false
	h.visible = false
	M._monsters.perils.list.clear()
	for c in M.get_children():
		if c is CanvasLayer:
			c.visible = false
	var cam: Camera2D = M.get_viewport().get_camera_2d()
	if cam != null and M._arg("zoom") != "":
		cam.zoom *= float(M._arg("zoom"))
	for i in 3:
		await M.get_tree().process_frame
	print("PRINCESSHALL hero at ", h.get_global_transform_with_canvas().origin, " zoom ", cam.zoom if cam != null else 0, " view ", M.get_viewport().get_visible_rect().size)
	await _snap("hall" + str(M._arg("zoom")))


## Her with each of the three on her: her tint must lie on her alone. Told by the lawn at the corners of her picture: the same with it as without.
func _ailing() -> void:
	await _still()
	h.world = boss.world + Vector2(4.5, 1.0)
	h._place()
	await _wait_calm(0.8)
	for q in ["none", "burn_t", "poison_t", "chill_t"]:
		for k in ["burn_t", "poison_t", "chill_t"]:
			boss.set(k, 4.0 if k == q else 0.0)
		boss.life = boss.max_life
		await _wait_calm(0.5)
		await _snap("ails_%s" % q)
		var over = M.fx.figures._tints.get(boss.get_instance_id()) if M.get("fx") != null else null
		print("PRINCESSAILS %s: %s" % [q, "no tint" if over == null or not over.visible else "tinted %s, by her own look-up %s" % [over.modulate, over.material == load("res://scripts/anew.gd").flat(boss._sprite)]])


func _poses() -> void:
	await _still()
	var home: Vector2 = boss.world
	for q in POSES:
		if M._arg("pose") != "" and not (q[0] in M._arg("pose").split(",")):
			continue
		boss.world = home
		boss.life = boss.max_life
		h.world = home + q[3]
		h._place()
		h.life = h.max_life
		await _wait_calm(1.0)
		boss.face = ((h.world - boss.world) as Vector2).normalized()
		if q[0] == "leap":
			boss.h2.a1["ri"] = 1
			boss.h2.a1["rn"] = 10
			boss.h2.a1["ph"] = 2
			boss.h2._lap_of(boss)
		boss.h2.start_act(boss, PR.ACTS, int(q[1]), h)
		var i := 0
		var since := 0.0
		var last := 0.0
		# (by her act's own clock; what she has laid goes on after it: 10 and so many seconds are that mark's own)
		while i < q[2].size() and since < 6.0:
			await M.get_tree().process_frame
			since += M.get_process_delta_time()
			var at: float = boss.h2.act["t"] if boss.h2.act != null else last
			last = at
			if float(q[2][i]) > 5.0:
				at = 0.0
				for r in M._monsters.perils.list:
					if str(r.get("a1", "")) == "princess:" + str(q[0]):
						at = 10.0 + float(r["t"])
						break
			if at >= float(q[2][i]) - 0.001:
				await _snap("%s_%d" % [q[0], i])
				print("PRINCESSANEW %s at %.2f, %d marks, her picture %s" % [q[0], at, M._monsters.perils.list.size(), boss._list])
				i += 1
		if q[0] == "leap" or q[0] == "ride":
			boss.h2.a1["ri"] = 0
			boss.h2.act = null
			boss.state = "chase"
		await _wait_calm(0.7)
		M._monsters.perils.list = M._monsters.perils.list.filter(func(r): return str(r.get("a1", "")) != "princess:snare")
	if M._arg("pose") != "" and not ("die" in M._arg("pose")):
		return
	boss.world = home
	h.world = home + Vector2(3.6, 1.6)
	h._place()
	await _wait_calm(0.9)
	# (no word of the hero's over the picture)
	M._speech = null
	boss.hurt(1e9)
	var t := 0.0
	for T in [0.35, 0.9, 1.5, 2.0, 2.6, 3.4]:
		while t < T:
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
		await _snap("die_%d" % roundi(T * 100))
	print("PRINCESSANEW POSES done")


# --- a real fight ------------------------------------------------------------------------------------------------------------------------------

func _season() -> void:
	M.set_class("warrior", true)
	Save.restore_run(M, M.trial_run("warrior", 16))
	M.loot.derive()


func _fight() -> void:
	h.unhurt = true
	h.world = M._spot_near(boss.world, 6.0, boss.world)
	if M._arg("princessintro") == "1":
		h.world = _clear_way(10.0)
	elif M._arg("side") != "":
		# (at the picture's right of her, or its left: `--side=1` or `-1`)
		h.world = M._free_near(boss.world + Vector2(1.0, -1.0).normalized() * 5.0 * float(M._arg("side")))
	h._place()
	M.loot.derive()
	_taught()
	# (`--alone=1`: the garden's others left out of it, so that nothing but her is in the film)
	if M._arg("alone") == "1":
		for o in M._monsters.list.duplicate():
			if is_instance_valid(o) and o != boss and o.kind != "pswan":
				M._monsters.list.erase(o)
				o.queue_free()
	h.life = h.max_life
	h.barrier = h.max_barrier
	M.loot.potions = M.loot.POTIONS
	h.unhurt = false
	var secs := float(M._arg("secs")) if M._arg("secs") != "" else 70.0
	if M._arg("life") != "":
		boss.life = boss.max_life * float(M._arg("life"))
	M._monsters.used = {}
	print("PRINCESSFIGHT FROM %d: his life %d, the hero's %d and %d" % [Engine.get_process_frames(), boss.life, h.life, h.max_barrier])
	var t := 0.0
	var flasks := 0
	var tex0 := Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED)
	var held := 0
	var slow := 0.0
	var said := 0
	var last_life: float = h.life
	while t < secs and is_instance_valid(boss) and not boss.dead:
		var a := Time.get_ticks_usec()
		await _frame()
		slow = maxf(slow, (Time.get_ticks_usec() - a) / 1000.0)
		t += M.get_process_delta_time()
		var now := 0
		for s in boss.art.sheets:
			if s != null:
				now += s.get_width() * s.get_height()
		held = maxi(held, now)
		if h.life < last_life - 1.0:
			print("PRINCESSFIGHT   %.1f s: the hero struck, %d left" % [t, h.life])
		last_life = h.life
		if floori(t / 5.0) != said:
			said = floori(t / 5.0)
			print("PRINCESSFIGHT   %d s: his life %d, the hero's %d, %.1f tiles apart, he %s; moves %s" % [roundi(t), boss.life, h.life, h.world.distance_to(boss.world), "waits" if boss.waits else boss._list, M._monsters.used])
		if h.life < h.max_life * 0.4 and M.loot.potions > 0 and h.alive:
			M.loot.drink()
			flasks += 1
		if not h.alive:
			print("PRINCESSFIGHT   he fell at %.1f s" % t)
			break
		# (he walks up to her, and stands through her entrance: it is not his to swing in)
		if boss.cine != null or boss.waits:
			h.auto_attack = false
			# (once her entrance has him, it walks him: boss_cine.gd `walk`)
			if boss.cine == null or boss.cine.waiting:
				_go(boss.world - h.world)
			continue
		_play()
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	h.auto_whirl = false
	print("PRINCESSFIGHT %.1f s: %s; his life %d%% left; moves %s; flasks %d; the most of his pictures held %.1f MB; the longest frame %.0f ms" % [t, "HE IS DEAD" if boss.dead else "time", roundi(100.0 * maxf(0.0, boss.life) / boss.max_life), M._monsters.used, flasks, held / 1e6, slow])
	var u := 0.0
	var fell: Vector2 = boss.world
	while u < (float(M._arg("after")) if M._arg("after") != "" else 5.0):
		# (he steps back from what comes up, to the side he is on)
		var off: Vector2 = h.world - fell
		_go((Vector2(1, -1) if off.x - off.y >= 0.0 else Vector2(-1, 1)) + off.normalized() * 0.4 if absf(off.x - off.y) < 3.6 and u < 1.2 else Vector2.ZERO)
		if h.auto_dir == Vector2.ZERO and is_instance_valid(boss):
			h._turn((boss.world - h.world).normalized())
		await _frame()
		u += M.get_process_delta_time()
	await _snap("after")


## A place `far` tiles from her with nothing standing between, the nearest there is to straight below her on the screen.
func _clear_way(far: float) -> Vector2:
	for k in 32:
		var a := PI / 4.0 + (k + 1) / 2 * (1.0 if k % 2 == 0 else -1.0) * TAU / 32.0
		var w := Vector2.from_angle(a)
		var ok := true
		for i in range(4, int(far * 5.0) + 3):
			for off in [-0.6, 0.0, 0.6]:
				var q: Vector2 = boss.world + w * 0.2 * i + w.orthogonal() * off
				if not M.map.walkable(floori(q.x), floori(q.y)):
					ok = false
			if not ok:
				break
		if ok:
			print("PRINCESSFIGHT he comes from %d degrees" % roundi(rad_to_deg(a)))
			return boss.world + w * far
	print("PRINCESSFIGHT no clear way to her")
	return M._free_near(boss.world + boss.face * far)


var _shot := 0

func _frame() -> void:
	await M.get_tree().process_frame
	if M._arg("frames") != "":
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_jpg("%s/f_%05d.jpg" % [M._arg("frames"), _shot], 0.95)
		_shot += 1


func _go(way: Vector2) -> void:
	h.auto_dir = Iso.to_screen(way.x, way.y).normalized() if way.length() > 0.01 else Vector2.ZERO


## Whether (`p`) will be struck within `soon` seconds by what she has out.
func _hot(p: Vector2, soon: float) -> bool:
	var a = boss.h2.act
	if a != null:
		var id := str(PR.ACTS[int(a["i"])]["id"])
		var T: float = a["t"]
		if id == "princess:lash" and T < 0.8 and T > 0.8 - soon * 1.4 and PR.in_lash(boss.world, boss.face, 1, p, 0.5):
			return true
		if id == "princess:vow" and T < 1.0 and T > 1.0 - soon * 2.2 and p.distance_to(boss.world) < 5.5:
			return true
		if id == "princess:leap" and T > 0.27 and T < 0.87 and p.distance_to(PR.hoof_at(boss.face, Vector2(a.get("x", 0.0), a.get("y", 0.0)))) < 2.3:
			return true
	for q in M._monsters.perils.list:
		var t: float = q["t"]
		var at := Vector2(q.get("x", 0.0), q.get("y", 0.0))
		match str(q.get("a1", "")):
			"princess:snare":
				if t < 0.1 and p.distance_to(at) < 2.9:
					return true
			"princess:eleven":
				if t > -soon and t < 1.4:
					var d := p - at
					var v := d.x * -float(q["fy"]) + d.y * float(q["fx"])
					for l in q["lines"]:
						if absf(v - float(l["v"])) < 0.72:
							return true
	return false


var _n := 0

func _play() -> void:
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	var p: Vector2 = h.world
	# (a player with his wits about him, not a machine: he sees it late as often as not)
	_n += 1
	if _hot(p, 0.42 if posmod(_n / 80, 3) > 0 else 0.12):
		var best := Vector2.ZERO
		var best_d := INF
		for i in 16:
			var w := Vector2.from_angle(i * TAU / 16.0)
			for k in range(1, 10):
				var q := p + w * 0.3 * k
				if not M.map.walkable(floori(q.x), floori(q.y)):
					break
				if not _hot(q, 0.5):
					if 0.3 * k < best_d:
						best_d = 0.3 * k
						best = w
					break
		if best != Vector2.ZERO:
			_go(best)
			return
	var foe = null
	for o in M._monsters.list:
		if is_instance_valid(o) and not o.dead and o.visible and (o == boss or o.state != "rise"):
			var d: float = o.world.distance_to(p) - (1.6 if o == boss else 0.0)
			if d < 9.0 and (foe == null or d < foe.world.distance_to(p) - (1.6 if foe == boss else 0.0)):
				foe = o
	if foe == null:
		foe = boss
	var to: Vector2 = foe.world - p
	h._turn(to.normalized())
	# (not on top of him: a blade's length off, and rather below him on the screen or beside him than before his face)
	if foe == boss and to.length() < 1.0:
		_go(-to if to.length() > 0.1 else Vector2(1, 0.2))
		h.auto_attack = true
		return
	if to.length() > 1.45:
		if not _hot(p + to.normalized() * 0.6, 0.35):
			var side := Vector2(1.0, -0.25) if p.x - p.y > foe.world.x - foe.world.y else Vector2(-0.25, 1.0)
			_go(foe.world + side * 1.3 - p if foe == boss and to.length() < 5.0 else to)
		return
	h.auto_attack = true
