## THE PRINCE PAINTED ANEW, IN THE RUNNING GAME (`--only=princeanew --princeanew=1 --shots=<dir> --phone=1266x585 --touch=1`): floor 17, the Black Room.
##   `--what=poses`  each of his moves begun and pictured at the seconds POSES says, the hero before him; then his death (`--pose=<name>`: only it)
##   `--what=look`   him and the hero side by side, standing (with `--princeanew=0` for today's)
##   `--what=fight`  a real fight, both their lives real, the hero played by `_play`: `--secs=70`, geared for floor `--gear=17`. Prints PRINCEFIGHT lines. With `--princeintro=1`
##     his entrance first. For a film `--frames=<dir>` keeps every picture as the phone shows it, the sound from --write-movie
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Save := preload("res://scripts/save.gd")
const Talents := preload("res://scripts/talents.gd")
const PC := preload("res://scripts/act3/prince.gd")
const M17 := preload("res://scripts/act3/marks17.gd")

## [name, act, seconds into it, where the hero stands from him (tiles)]
const POSES := [
	["thrust", 0, [0.74, 0.87, 0.95], Vector2(3.4, 0.6)], ["masks", 1, [0.72, 0.87, 1.2], Vector2(4.4, 0.8)], ["dance", 2, [0.7, 0.87, 10.3, 11.1, 11.55, 11.74], Vector2(2.6, 2.2)],
	["waltz", 5, [0.45, 0.8, 1.1], Vector2(3.0, 1.0)], ["dart", 4, [0.26, 0.42], Vector2(3.0, 1.4)], ["midnight", 3, [0.8, 0.97, 1.5, 2.4], Vector2(3.0, 1.6)],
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
	M.go_to("floor17", "down")
	await M._wait(1.5)
	h = M.hero
	for m in M._monsters.list:
		if is_instance_valid(m) and m.boss:
			boss = m
	if boss == null:
		print("PRINCEANEW WRONG: no boss")
		return
	if M._touch != null:
		M._touch.set_process(false)
	match what:
		"look":
			await _look()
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
	boss.h2._keep()["dart_cd"] = 99.0
	boss.h2._keep()["waltz"] = 0
	for k in boss.h2.cds.size():
		boss.h2.cds[k] = 99.0


func _look() -> void:
	await _still()
	for k in 3:
		h.world = boss.world + [Vector2(2.0, 0.4), Vector2(1.5, 1.5), Vector2(0.3, 2.1)][k]
		h._place()
		await _wait_calm(0.7)
		await _snap("look%d" % k)
	await _calls()
	print("PRINCEANEW LOOK done")


## What the hall's light, and Midnight's rings, cost in draw calls: the same picture with them and without.
func _calls() -> void:
	if not boss.has_meta("hall") or boss.get_meta("hall") == null:
		return
	var hall = boss.get_meta("hall")
	var n: Array = []
	for on in [true, false]:
		hall.visible = on
		await _wait_calm(0.2)
		n.append(_canvas_calls())
	hall.visible = true
	boss.h2.start_act(boss, PC.ACTS, 3, h)
	var most := 0
	var at := 0.0
	while at < 9.0:
		await M.get_tree().process_frame
		at += M.get_process_delta_time()
		var live: Array = []
		for r in M._monsters.perils.list:
			for g in r.get("fx_pool", []):
				if str(r["a1"]) == "prince:chime" and g.visible:
					live.append(g)
		if live.size() > most:
			most = live.size()
	print("PRINCEANEW CALLS: %d with the hall's light, %d without; Midnight's rings, one each, at most %d at once" % [n[0], n[1], most])


func _canvas_calls() -> int:
	return RenderingServer.viewport_get_render_info(M.get_viewport().get_viewport_rid(), RenderingServer.VIEWPORT_RENDER_INFO_TYPE_CANVAS, RenderingServer.VIEWPORT_RENDER_INFO_DRAW_CALLS_IN_FRAME)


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
		await _wait_calm(0.9)
		if q[0] == "dart":
			boss.h2._keep()["wx"] = 0.7
			boss.h2._keep()["wy"] = -0.7
		boss.h2.start_act(boss, PC.ACTS, int(q[1]), h)
		var i := 0
		var since := 0.0
		# (by his act's own clock; the ring goes on after it)
		while i < q[2].size() and (boss.h2.act != null or q[0] == "dance") and since < 4.0:
			await M.get_tree().process_frame
			since += M.get_process_delta_time()
			var at: float = boss.h2.act["t"] if boss.h2.act != null else since
			# (the ring by its own age, ten and so many seconds)
			for r in M._monsters.perils.list:
				if str(r.get("a1", "")) == "prince:dance" and float(q[2][i]) > 10.0:
					at = 10.0 + float(r["t"])
			if at >= float(q[2][i]):
				await _snap("%s_%d" % [q[0], i])
				print("PRINCEANEW %s at %.2f, %d marks, his frame %s" % [q[0], at, M._monsters.perils.list.size(), boss._list])
				i += 1
		await M._wait(0.7)
	if M._arg("pose") != "" and M._arg("pose") != "die":
		return
	# (`--dieat=x,y`: where he falls; the doorway, say)
	if M._arg("dieat") != "":
		home = Vector2(float(M._arg("dieat").get_slice(",", 0)), float(M._arg("dieat").get_slice(",", 1)))
	boss.world = home
	h.world = home + (Vector2(3.6, 1.6) if M._arg("dieat") == "" else Vector2(-3.6, 1.0))
	h._place()
	await _wait_calm(0.9)
	# (no word of the hero's over the picture)
	M._speech = null
	boss.hurt(1e9)
	var t := 0.0
	for T in [0.4, 0.62, 1.02, 1.45, 1.8, 2.15, 2.9, 4.2]:
		while t < T:
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
		await _snap("die_%d" % roundi(T * 100))
	print("PRINCEANEW POSES done")


# --- a real fight ------------------------------------------------------------------------------------------------------------------------------

func _season() -> void:
	M.set_class("warrior", true)
	Save.restore_run(M, M.trial_run("warrior", int(M._arg("gear")) if M._arg("gear") != "" else 17))
	M.loot.derive()


func _fight() -> void:
	h.unhurt = true
	h.world = Vector2(115.6, 30.0) if boss.cine != null else M._spot_near(boss.world, 6.0, boss.world)
	h._place()
	M.loot.derive()
	_taught()
	for r in M.map.rooms:
		if r["kind"] == "boss":
			_room = Rect2(float(r["x"]), float(r["y"]), float(r["w"]), float(r["h"]))
	h.life = h.max_life
	h.barrier = h.max_barrier
	M.loot.potions = M.loot.POTIONS
	h.unhurt = false
	var secs := float(M._arg("secs")) if M._arg("secs") != "" else 70.0
	if M._arg("life") != "":
		boss.life = boss.max_life * float(M._arg("life"))
	# (the ball before his room cleared, as one who comes to him has cleared it)
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o) and o != boss:
			M._monsters.list.erase(o)
			o.queue_free()
	M._monsters.used = {}
	print("PRINCEFIGHT FROM %d: his life %d, the hero's %d and %d" % [Engine.get_process_frames(), boss.life, h.life, h.max_barrier])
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
			print("PRINCEFIGHT   %.1f s: the hero struck, %d left" % [t, h.life])
		last_life = h.life
		if floori(t / 5.0) != said:
			said = floori(t / 5.0)
			print("PRINCEFIGHT   %d s: his life %d, the hero's %d, %.1f tiles apart, he %s; moves %s" % [roundi(t), boss.life, h.life, h.world.distance_to(boss.world), "waits" if boss.waits else boss._list, M._monsters.used])
		if h.life < h.max_life * 0.55 and M.loot.potions > 0 and h.alive:
			M.loot.drink()
			flasks += 1
		if not h.alive:
			print("PRINCEFIGHT   he fell at %.1f s" % t)
			break
		if boss.cine == null:
			_play()
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	print("PRINCEFIGHT %.1f s: %s; his life %d%% left; moves %s; flasks %d; the most of his pictures held %.1f MB; the longest frame %.0f ms" % [t, "HE IS DEAD" if boss.dead else "time", roundi(100.0 * maxf(0.0, boss.life) / boss.max_life), M._monsters.used, flasks, held / 1e6, slow])
	var u := 0.0
	var fell: Vector2 = boss.world
	while u < 8.6:
		# (he steps back from what comes up, to the side he is on)
		var off: Vector2 = h.world - fell
		_go((Vector2(1, -1) if off.x - off.y >= 0.0 else Vector2(-1, 1)) + off.normalized() * 0.4 if absf(off.x - off.y) < 6.0 and u < 2.6 else Vector2.ZERO)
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


## Whether (`p`) will be struck within `soon` seconds by what he has out.
func _hot(p: Vector2, soon: float) -> bool:
	var a = boss.h2.act
	if a != null and int(a["i"]) == 0 and float(a["t"]) < 0.9 and float(a["t"]) > 0.87 - soon * 1.3:
		var d: Vector2 = p - boss.world
		var f: Vector2 = boss.face
		if d.dot(f) > -0.5 and d.dot(f) < 5.2 and absf(d.cross(f)) < 1.25:
			return true
	for q in M._monsters.perils.list:
		var t: float = q["t"]
		var at := Vector2(q.get("x", 0.0), q.get("y", 0.0))
		match str(q.get("a1", "")):
			"prince:mask":
				if int(q["done"]) == 0 and t < 0.8:
					for s in [0.0, 0.12, 0.24, 0.36]:
						if t + s <= 0.8 and s <= soon and p.distance_to(M17.mask_where(M._monsters.perils, q, t + s)[0]) < 1.1:
							return true
			"prince:dance":
				if t > 0.45 and t < 1.76 and p.distance_to(at) < float(q.get("dc", 2.5)) + 0.5:
					return true
			"prince:chime":
				var u: float = t + soon * 0.6 - float(q["d"])
				if int(q["done"]) == 0 and u > 0.0:
					var r: float = float(PC.CHIME["speed"][int(q["b"])]) * u
					var r0: float = float(PC.CHIME["speed"][int(q["b"])]) * maxf(0.0, u - soon * 0.6)
					var d := p.distance_to(at)
					if d < r + 0.8 and d > r0 - 0.8 and not PC.chime_gap(q, p, d):
						return true
	return false


var _n := 0
var _room := Rect2()

func _play() -> void:
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	var p: Vector2 = h.world
	# (a player with his wits about him, not a machine: he sees it late as often as not)
	_n += 1
	if _hot(p, 0.62 if posmod(_n / 80, 7) > 0 else 0.15):
		var best := Vector2.ZERO
		var best_d := INF
		for i in 16:
			var w := Vector2.from_angle(i * TAU / 16.0)
			for k in range(1, 16):
				var q := p + w * 0.3 * k
				# (he stays in the Black Room)
				if not M.map.walkable(floori(q.x), floori(q.y)) or not _room.grow(-0.8).has_point(q):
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
