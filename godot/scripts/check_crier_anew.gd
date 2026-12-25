## THE CRIER PAINTED ANEW, IN THE RUNNING GAME (`--only=crieranew --crieranew=1 --shots=<dir> --phone=1266x585 --touch=1`): floor 11, his square.
##   `--what=poses`  each of his moves begun and pictured at the seconds POSES says, the hero before him; then his death (`--pose=<name>`: one of them)
##   `--what=look`   him and the hero side by side, standing (with `--crieranew=0` for today's)
##   `--what=hall`   his square empty, for his drawn fight (tools/crier_fight_drawn.py); `--zoom=1.5` nearer, `--off=x,y` tiles from its middle
##   `--what=fight`  a real fight, both their lives real, the hero played by `_play`: `--secs=70`. Prints CRFIGHT lines. For a film:
##     `--frames=<dir>` keeps every picture as the phone shows it from the frame CRFIGHT FROM says, the sound from --write-movie
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Save := preload("res://scripts/save.gd")
const Talents := preload("res://scripts/talents.gd")
const CR := preload("res://scripts/act2/crier.gd")

## [name, act, seconds into it, where the hero stands from him (tiles)]
const POSES := [
	["toll", 0, [0.8, 0.95, 0.985, 1.5, 1.6, 1.72], Vector2(3.0, 0.6)], ["shout", 1, [1.0, 1.6, 1.74, 1.82, 1.95, 2.1, 2.55, 2.95, 3.25, 3.5], Vector2(4.6, 0.8)],
	["proclaim", 2, [1.2, 1.41, 1.46, 1.7, 2.6], Vector2(4.2, 0.4)], ["crowd", 3, [1.3, 1.62, 1.9, 2.3], Vector2(3.6, 1.4)],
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
	M.go_to("floor11", "down")
	await M._wait(1.5)
	h = M.hero
	for m in M._monsters.list:
		if is_instance_valid(m) and m.boss:
			boss = m
	if boss == null:
		print("CRANEW WRONG: no boss")
		return
	if M._touch != null:
		M._touch.set_process(false)
	match what:
		"look":
			await _look()
		"hall":
			await _hall()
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
	boss.waits = false
	_taught()
	# (in the middle of his hall)
	for r in M.map.rooms:
		if r["kind"] == "boss":
			boss.world = M._free_near(Vector2(float(r["x"]) + float(r["w"]) / 2.0, float(r["y"]) + float(r["h"]) / 2.0) + Vector2(-3.2, 2.6))
	h.world = boss.world + Vector2(3, 0.5)
	h._place()
	await _wait_calm(0.6)
	while boss.h2.act != null:
		await _wait_calm(0.1)
	await _wait_calm(3.0)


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
	for k in boss.h2.cds.size():
		boss.h2.cds[k] = 99.0


func _look() -> void:
	await _still()
	for k in 3:
		boss.face = [Vector2(1, 0), Vector2(1, 0), Vector2(0, 1)][k]
		h.world = boss.world + [Vector2(2.0, 0.0), Vector2(2.0, -1.1), Vector2(0.0, 2.1)][k]
		h._place()
		if M._arg("burn") != "":
			# (`--burn=1`: burning, poisoned, chilled: the tint lies on him and not on a box round him)
			boss.burn_t = 5.0 if k == 0 else 0.0
			boss.poison_t = 5.0 if k == 1 else 0.0
			boss.chill_t = 5.0 if k == 2 else 0.0
		await _wait_calm(0.7)
		await _snap("look%d" % k)
	print("CRANEW LOOK done")


func _hall() -> void:
	await _still()
	var o := Vector2.ZERO
	if M._arg("off") != "":
		var q: PackedStringArray = String(M._arg("off")).split(",")
		o = Vector2(float(q[0]), float(q[1]))
	h.world = boss.world + Vector2(3.2, -2.6) + o
	h._place()
	boss.set_process(false)
	boss.world = Vector2(-90, -90)
	boss.position = Vector2(-9000, -9000)
	M._monsters.set_process(false)
	M._monsters.perils.list.clear()
	await M._wait(1.6)
	h.visible = false
	for c in M.get_children():
		if c is CanvasLayer:
			c.visible = false
	var cam: Camera2D = M.get_viewport().get_camera_2d()
	if M._arg("zoom") != "" and cam != null:
		cam.zoom *= float(M._arg("zoom"))
	for i in 3:
		await M.get_tree().process_frame
	await _snap("hall")
	print("CRANEW HALL done; the picture is laid by %s" % M.get_viewport().get_canvas_transform())


func _poses() -> void:
	await _still()
	var home: Vector2 = boss.world
	for q in POSES:
		if M._arg("pose") != "" and M._arg("pose") != q[0]:
			continue
		boss.world = home
		h.world = home + q[3]
		h._place()
		h.life = h.max_life
		await _wait_calm(0.4)
		boss.face = q[3].normalized()
		boss.h2.start_act(boss, CR.ACTS, int(q[1]), h)
		var i := 0
		while boss.h2.act != null and i < q[2].size():
			await M.get_tree().process_frame
			if boss.h2.act != null and float(boss.h2.act["t"]) >= float(q[2][i]):
				await _snap("%s_%d" % [q[0], i])
				print("CRANEW %s at %.2f, %d marks, his frame %s" % [q[0], boss.h2.act["t"] if boss.h2.act != null else -1.0, M._monsters.perils.list.size(), boss._list])
				i += 1
		await M._wait(0.3)
	if M._arg("pose") != "" and M._arg("pose") != "die":
		return
	boss.world = home
	h.world = home + Vector2(3.6, 1.6)
	h._place()
	await _wait_calm(0.9)
	# (no word of the hero's over the picture)
	M._speech = null
	boss.hurt(1e9)
	var t := 0.0
	for T in [0.3, 0.6, 1.0, 1.4, 1.9, 2.6]:
		while t < T:
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
		await _snap("die_%d" % roundi(T * 100))
	print("CRANEW POSES done")


# --- a real fight ------------------------------------------------------------------------------------------------------------------------------

func _season() -> void:
	M.set_class("warrior", true)
	Save.restore_run(M, M.trial_run("warrior", 11))
	M.loot.derive()


func _fight() -> void:
	h.unhurt = true
	h.world = M._spot_near(boss.world, 8.2, boss.world)
	h._place()
	M.loot.derive()
	_taught()
	# (with his entrance's switch on: walked in to it, and the fight from its end)
	print("CRFIGHT WALKS IN %d" % Engine.get_process_frames())
	var w := 0.0
	while w < 24.0 and (boss.waits or boss.cine != null):
		h.unhurt = true
		# (walked up to him; from then on the scene walks the hero)
		if boss.cine == null or boss.cine.waiting:
			_go(boss.world - h.world)
		await _frame()
		w += M.get_process_delta_time()
	h.auto_dir = Vector2.ZERO
	h.life = h.max_life
	h.barrier = h.max_barrier
	M.loot.potions = M.loot.POTIONS
	h.unhurt = false
	var secs := float(M._arg("secs")) if M._arg("secs") != "" else 70.0
	if M._arg("life") != "":
		boss.life = boss.max_life * float(M._arg("life"))
	M._monsters.used = {}
	print("CRFIGHT FROM %d: his life %d, the hero's %d and %d" % [Engine.get_process_frames(), boss.life, h.life, h.max_barrier])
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
			print("CRFIGHT   %.1f s: the hero struck, %d left" % [t, h.life])
		last_life = h.life
		if floori(t / 5.0) != said:
			said = floori(t / 5.0)
			print("CRFIGHT   %d s: his life %d, the hero's %d, %.1f tiles apart, he %s; moves %s" % [roundi(t), boss.life, h.life, h.world.distance_to(boss.world), "waits" if boss.waits else boss._list, M._monsters.used])
		if h.life < h.max_life * 0.4 and M.loot.potions > 0 and h.alive:
			M.loot.drink()
			flasks += 1
		if not h.alive:
			print("CRFIGHT   he fell at %.1f s" % t)
			break
		_play()
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	print("CRFIGHT %.1f s: %s; his life %d%% left; moves %s; flasks %d; the most of his pictures held %.1f MB; the longest frame %.0f ms" % [t, "HE IS DEAD" if boss.dead else "time", roundi(100.0 * maxf(0.0, boss.life) / boss.max_life), M._monsters.used, flasks, held / 1e6, slow])
	var u := 0.0
	var fell: Vector2 = boss.world
	while u < 5.0:
		# (he steps back from what comes up, to the side he is on)
		var off: Vector2 = h.world - fell
		_go((Vector2(1, -1) if off.x - off.y >= 0.0 else Vector2(-1, 1)) + off.normalized() * 0.4 if absf(off.x - off.y) < 3.6 and u < 1.2 else Vector2.ZERO)
		if h.auto_dir == Vector2.ZERO and is_instance_valid(boss):
			h._turn((boss.world - h.world).normalized())
		await _frame()
		u += M.get_process_delta_time()
	await _snap("after")


var _shot := 0

func _frame() -> void:
	await M.get_tree().process_frame
	if M._arg("frames") != "":
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_jpg("%s/f_%05d.jpg" % [M._arg("frames"), _shot], 0.95)
		_shot += 1


func _go(way: Vector2) -> void:
	h.auto_dir = Iso.to_screen(way.x, way.y).normalized() if way.length() > 0.01 else Vector2.ZERO


## Whether (`p`) will be struck within `soon` seconds by what he is at.
func _hot(p: Vector2, soon: float) -> bool:
	for q in M._monsters.perils.list:
		var n := str(q.get("a1", ""))
		if not n.begins_with("crier:"):
			continue
		var s: float = float(q["t"]) - float(q["hit"])
		var at := Vector2(q["x"], q["y"])
		var f := Vector2(q["fx"], q["fy"])
		if n == "crier:toll" and s < 0.05 and p.distance_to(at) < float(CR.TOLL["r"]) + 0.4:
			return true
		if n == "crier:decree" and s > -soon * 1.6 and s < float(CR.DECREE["out"]):
			var d := p - at
			var x := d.dot(f)
			if absf(d.dot(Vector2(f.y, -f.x))) < float(CR.DECREE["half"]) + 0.3 and x > 0.9 and x < float(q["d"]) + 0.3:
				return true
	return false


## THE ONE SPOT none of his shout reaches, while it is on: null where there is none.
func _calm_spot():
	for q in M._monsters.perils.list:
		if str(q.get("a1", "")) == "crier:shout9" and float(q["b"]) > 2.6 and float(q["t"]) > 0.55 and float(q["t"]) < float(q["hit"]) + 1.3:
			return Vector2(q["x"], q["y"]) - Vector2(q["fx"], q["fy"]) * minf(2.7, (float(q["b"]) + 2.05) / 2.0)
	return null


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
	# (his shout: round him to the one spot, two times in three)
	var spot = _calm_spot()
	if spot != null and posmod(_n / 90, 3) > 0:
		var d: Vector2 = spot - p
		if d.length() > 0.3:
			var off: Vector2 = p - boss.world
			# (not through him: round)
			if d.normalized().dot(-off.normalized()) > 0.7 and off.length() < 2.4:
				d = d.normalized() + off.normalized().orthogonal() * (1.2 if off.orthogonal().dot(d) >= 0.0 else -1.2)
			_go(d)
		return
	# (his banner comes at one who stands off: so back, now and then, till he has flung it)
	if boss.h2.act == null and not M._monsters.used.has("crier_proclaim") and boss.life < boss.max_life * 0.33 and p.distance_to(boss.world) < 4.6:
		var mid := Vector2.ZERO
		for r in M.map.rooms:
			if r["kind"] == "boss":
				mid = Vector2(float(r["x"]) + float(r["w"]) / 2.0, float(r["y"]) + float(r["h"]) / 2.0)
		_go((p - boss.world).normalized() + (mid - p).normalized() * 0.8)
		return
	var foe = null
	for o in M._monsters.list:
		if is_instance_valid(o) and not o.dead and o.visible and (o == boss or o.state != "rise"):
			var d: float = o.world.distance_to(p) - (1.6 if o == boss else 0.0)
			if d < 9.0 and (foe == null or d < foe.world.distance_to(p) - (1.6 if foe == boss else 0.0)):
				foe = o
	if foe == null:
		foe = boss
	if foe == boss and boss.waits:
		return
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
